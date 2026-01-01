from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional
from datetime import datetime
import re


class RSAPublicKeyResponse(BaseModel):
    """Response containing RSA public key for client-side encryption"""
    public_key: str


class PasswordSetupRequest(BaseModel):
    """Request to set username and password after Google OAuth"""
    username: str = Field(..., min_length=3, max_length=50)
    encrypted_password: str = Field(..., description="RSA encrypted password from client")
    book_name: Optional[str] = Field(None, max_length=255)
    
    @validator('username')
    def validate_username(cls, v):
        if not re.match(r'^[a-z0-9]+$', v):
            raise ValueError('Username can only contain lowercase letters (a-z) and numbers (0-9)')
        return v


class SignInRequest(BaseModel):
    """Request for signing in with username/email and password"""
    identifier: str = Field(..., description="Username or email")
    encrypted_password: str = Field(..., description="RSA encrypted password from client")


class PasswordResetRequest(BaseModel):
    """Request to reset password"""
    email: EmailStr
    new_encrypted_password: str = Field(..., description="RSA encrypted new password")


class UserResponse(BaseModel):
    """User response model"""
    id: int
    username: str
    email: str
    full_name: Optional[str]
    avatar_url: Optional[str]
    current_book_name: Optional[str]
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login: Optional[datetime]
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """JWT token response"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class MessageResponse(BaseModel):
    """Generic message response"""
    message: str
    success: bool = True
