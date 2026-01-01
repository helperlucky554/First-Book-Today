from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta

from app.core.database import get_db
from app.core.config import settings
from app.core.security import rsa_manager, create_access_token
from app.services.user_service import UserService
from app.services.oauth_service import oauth_service
from app.schemas.auth import (
    RSAPublicKeyResponse,
    PasswordSetupRequest,
    SignInRequest,
    PasswordResetRequest,
    UserResponse,
    TokenResponse,
    MessageResponse,
)
from app.api.dependencies import get_current_active_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/public-key", response_model=RSAPublicKeyResponse)
async def get_public_key():
    """
    Get RSA Public Key for client-side password encryption (Phase 1 of Double-Lock)
    Client must call this endpoint on app load to get the public key
    """
    return RSAPublicKeyResponse(public_key=rsa_manager.get_public_key_pem())


@router.get("/google/authorize")
async def google_authorize():
    """
    Initiate Google OAuth flow
    Returns authorization URL for frontend to redirect user
    """
    authorization_url, state = oauth_service.get_authorization_url(
        redirect_uri=settings.GOOGLE_REDIRECT_URI
    )
    
    return {
        "authorization_url": authorization_url,
        "state": state,
    }


@router.get("/google/callback")
async def google_callback(
    code: str,
    state: str,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """
    Handle Google OAuth callback
    This endpoint receives the authorization code from Google
    """
    try:
        # Exchange authorization code for access token
        google = oauth_service.oauth.create_client('google')
        token = await google.authorize_access_token(
            request=None,
            code=code,
            redirect_uri=settings.GOOGLE_REDIRECT_URI,
        )
        
        # Get user info from Google
        user_info = await oauth_service.get_google_user_info(token)
        
        if not user_info:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to get user information from Google"
            )
        
        google_id = user_info.get('sub')
        email = user_info.get('email')
        full_name = user_info.get('name')
        avatar_url = user_info.get('picture')
        
        # Check if user already exists
        existing_user = await UserService.get_user_by_google_id(db, google_id)
        
        if existing_user:
            # User exists - check if they have completed setup
            if existing_user.username.startswith('temp_'):
                # Redirect to setup page
                return RedirectResponse(
                    url=f"{settings.FRONTEND_URL}/auth/setup?temp_user_id={existing_user.id}"
                )
            else:
                # User is fully set up - create token and log them in
                access_token = create_access_token(
                    data={"sub": existing_user.id, "email": existing_user.email}
                )
                
                # Set HTTPOnly cookie
                response.set_cookie(
                    key="access_token",
                    value=access_token,
                    httponly=True,
                    secure=settings.COOKIE_SECURE,
                    samesite=settings.COOKIE_SAMESITE,
                    max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
                    domain=settings.COOKIE_DOMAIN,
                )
                
                return RedirectResponse(url=f"{settings.FRONTEND_URL}/dashboard")
        else:
            # Create new user
            new_user = await UserService.create_user_from_google(
                db=db,
                email=email,
                google_id=google_id,
                full_name=full_name,
                avatar_url=avatar_url,
            )
            
            # Redirect to setup page
            return RedirectResponse(
                url=f"{settings.FRONTEND_URL}/auth/setup?temp_user_id={new_user.id}"
            )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"OAuth error: {str(e)}"
        )


@router.post("/setup", response_model=TokenResponse)
async def setup_user_credentials(
    request: PasswordSetupRequest,
    temp_user_id: int,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """
    Complete user setup after Google OAuth
    User provides username, password (RSA encrypted), and optional book name
    Implements Double-Lock protocol
    """
    # Get temp user
    user = await UserService.get_user_by_id(db, temp_user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if not user.username.startswith('temp_'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User has already completed setup"
        )
    
    # Check if username is available
    username_available = await UserService.check_username_available(db, request.username)
    
    if not username_available:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username is already taken"
        )
    
    # Setup user credentials (Double-Lock: decrypt + hash)
    user = await UserService.setup_user_credentials(
        db=db,
        user=user,
        username=request.username,
        encrypted_password=request.encrypted_password,
        book_name=request.book_name,
    )
    
    # Create access token
    access_token = create_access_token(
        data={"sub": user.id, "email": user.email}
    )
    
    # Set HTTPOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        domain=settings.COOKIE_DOMAIN,
    )
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/signin", response_model=TokenResponse)
async def sign_in(
    request: SignInRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """
    Sign in with username/email and password
    Implements Double-Lock protocol
    """
    # Authenticate user (Double-Lock: decrypt + verify hash)
    user = await UserService.authenticate_user(
        db=db,
        identifier=request.identifier,
        encrypted_password=request.encrypted_password,
    )
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    
    # Create access token
    access_token = create_access_token(
        data={"sub": user.id, "email": user.email}
    )
    
    # Set HTTPOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        domain=settings.COOKIE_DOMAIN,
    )
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(
    request: PasswordResetRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Reset password for a user
    Implements Double-Lock protocol
    """
    try:
        await UserService.reset_password(
            db=db,
            email=request.email,
            new_encrypted_password=request.new_encrypted_password,
        )
        
        return MessageResponse(
            message="Password reset successfully",
            success=True,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.post("/signout")
async def sign_out(response: Response):
    """Sign out user by clearing the access token cookie"""
    response.delete_cookie(
        key="access_token",
        domain=settings.COOKIE_DOMAIN,
    )
    
    return MessageResponse(
        message="Signed out successfully",
        success=True,
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user),
):
    """Get current authenticated user information"""
    return UserResponse.model_validate(current_user)


@router.get("/check-username/{username}")
async def check_username_availability(
    username: str,
    db: AsyncSession = Depends(get_db),
):
    """Check if username is available"""
    available = await UserService.check_username_available(db, username)
    
    return {
        "username": username,
        "available": available,
    }
