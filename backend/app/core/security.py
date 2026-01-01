from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.backends import default_backend
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import JWTError, jwt
from typing import Optional
import base64
import os

from app.core.config import settings


class RSAKeyManager:
    """Manages RSA key pair for Double-Lock encryption protocol"""
    
    def __init__(self):
        self.private_key = None
        self.public_key = None
        self._initialize_keys()
    
    def _initialize_keys(self):
        """Initialize or load RSA keys"""
        if settings.RSA_PRIVATE_KEY and settings.RSA_PUBLIC_KEY:
            # Load existing keys from environment
            self.private_key = serialization.load_pem_private_key(
                settings.RSA_PRIVATE_KEY.encode(),
                password=None,
                backend=default_backend()
            )
            self.public_key = serialization.load_pem_public_key(
                settings.RSA_PUBLIC_KEY.encode(),
                backend=default_backend()
            )
        else:
            # Generate new keys
            self.private_key = rsa.generate_private_key(
                public_exponent=65537,
                key_size=2048,
                backend=default_backend()
            )
            self.public_key = self.private_key.public_key()
            
            # Save to environment file (for persistence)
            self._save_keys_to_env()
    
    def _save_keys_to_env(self):
        """Save generated keys to .env file"""
        private_pem = self.private_key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption()
        ).decode()
        
        public_pem = self.public_key.public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo
        ).decode()
        
        env_path = os.path.join(os.path.dirname(__file__), "..", "..", ".env")
        if os.path.exists(env_path):
            with open(env_path, "a") as f:
                f.write(f"\n# RSA Keys (Auto-generated)\n")
                f.write(f'RSA_PRIVATE_KEY="{private_pem}"\n')
                f.write(f'RSA_PUBLIC_KEY="{public_pem}"\n')
    
    def get_public_key_pem(self) -> str:
        """Return public key in PEM format for client"""
        return self.public_key.public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo
        ).decode()
    
    def decrypt_password(self, encrypted_password: str) -> str:
        """
        Decrypt password sent from client (Phase 2 of Double-Lock)
        Password is decrypted in memory and immediately hashed
        """
        try:
            # Decode base64 encrypted password
            encrypted_bytes = base64.b64decode(encrypted_password)
            
            # Decrypt using private key
            decrypted_bytes = self.private_key.decrypt(
                encrypted_bytes,
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None
                )
            )
            
            # Return decrypted password as string
            return decrypted_bytes.decode('utf-8')
        except Exception as e:
            raise ValueError(f"Failed to decrypt password: {str(e)}")


# Initialize RSA Key Manager
rsa_manager = RSAKeyManager()

# Password hashing context using Argon2 (Phase 3 of Double-Lock)
pwd_context = CryptContext(
    schemes=["argon2"],
    deprecated="auto",
    argon2__memory_cost=65536,
    argon2__time_cost=3,
    argon2__parallelism=4,
)


def hash_password(password: str) -> str:
    """
    Hash password using Argon2 (Phase 3 of Double-Lock)
    This is called immediately after RSA decryption
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "iat": datetime.utcnow()})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """Decode and verify JWT token"""
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )
        return payload
    except JWTError:
        return None
