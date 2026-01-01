from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import Optional
from datetime import datetime

from app.models.user import User
from app.core.security import hash_password, verify_password, rsa_manager


class UserService:
    """Service layer for user operations"""
    
    @staticmethod
    async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
        """Get user by ID"""
        result = await db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()
    
    @staticmethod
    async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
        """Get user by email"""
        result = await db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()
    
    @staticmethod
    async def get_user_by_username(db: AsyncSession, username: str) -> Optional[User]:
        """Get user by username"""
        result = await db.execute(select(User).where(User.username == username))
        return result.scalar_one_or_none()
    
    @staticmethod
    async def get_user_by_google_id(db: AsyncSession, google_id: str) -> Optional[User]:
        """Get user by Google ID"""
        result = await db.execute(select(User).where(User.google_id == google_id))
        return result.scalar_one_or_none()
    
    @staticmethod
    async def get_user_by_identifier(db: AsyncSession, identifier: str) -> Optional[User]:
        """Get user by username or email"""
        result = await db.execute(
            select(User).where(
                or_(User.username == identifier, User.email == identifier)
            )
        )
        return result.scalar_one_or_none()
    
    @staticmethod
    async def create_user_from_google(
        db: AsyncSession,
        email: str,
        google_id: str,
        full_name: Optional[str] = None,
        avatar_url: Optional[str] = None,
    ) -> User:
        """
        Create a new user from Google OAuth
        Username and password will be set later
        """
        user = User(
            email=email,
            google_id=google_id,
            oauth_provider="google",
            full_name=full_name,
            avatar_url=avatar_url,
            is_verified=True,
            username=f"temp_{google_id[:10]}",
            last_login=datetime.utcnow(),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
        return user
    
    @staticmethod
    async def setup_user_credentials(
        db: AsyncSession,
        user: User,
        username: str,
        encrypted_password: str,
        book_name: Optional[str] = None,
    ) -> User:
        """
        Set username and password for user after Google OAuth
        Implements Double-Lock: decrypt RSA encrypted password, then hash with Argon2
        """
        # Phase 2: Decrypt password using RSA private key
        plain_password = rsa_manager.decrypt_password(encrypted_password)
        
        # Phase 3: Hash password using Argon2
        hashed_password = hash_password(plain_password)
        
        # Update user
        user.username = username
        user.hashed_password = hashed_password
        user.current_book_name = book_name
        
        await db.commit()
        await db.refresh(user)
        return user
    
    @staticmethod
    async def authenticate_user(
        db: AsyncSession,
        identifier: str,
        encrypted_password: str,
    ) -> Optional[User]:
        """
        Authenticate user with username/email and password
        Implements Double-Lock: decrypt RSA encrypted password, then verify Argon2 hash
        """
        # Get user by username or email
        user = await UserService.get_user_by_identifier(db, identifier)
        
        if not user or not user.hashed_password:
            return None
        
        # Phase 2: Decrypt password using RSA private key
        plain_password = rsa_manager.decrypt_password(encrypted_password)
        
        # Phase 3: Verify password against Argon2 hash
        if not verify_password(plain_password, user.hashed_password):
            return None
        
        # Update last login
        user.last_login = datetime.utcnow()
        await db.commit()
        
        return user
    
    @staticmethod
    async def reset_password(
        db: AsyncSession,
        email: str,
        new_encrypted_password: str,
    ) -> User:
        """
        Reset user password
        Implements Double-Lock: decrypt RSA encrypted password, then hash with Argon2
        """
        user = await UserService.get_user_by_email(db, email)
        
        if not user:
            raise ValueError("User not found")
        
        # Phase 2: Decrypt password using RSA private key
        plain_password = rsa_manager.decrypt_password(new_encrypted_password)
        
        # Phase 3: Hash password using Argon2
        user.hashed_password = hash_password(plain_password)
        
        await db.commit()
        await db.refresh(user)
        return user
    
    @staticmethod
    async def check_username_available(db: AsyncSession, username: str) -> bool:
        """Check if username is available"""
        user = await UserService.get_user_by_username(db, username)
        return user is None
    
    @staticmethod
    async def check_email_available(db: AsyncSession, email: str) -> bool:
        """Check if email is available"""
        user = await UserService.get_user_by_email(db, email)
        return user is None
