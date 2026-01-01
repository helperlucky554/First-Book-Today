from authlib.integrations.starlette_client import OAuth
from authlib.integrations.base_client import OAuthError
from typing import Optional, Dict
import httpx

from app.core.config import settings


class OAuthService:
    """Service for handling OAuth operations"""
    
    def __init__(self):
        self.oauth = OAuth()
        self._configure_google()
    
    def _configure_google(self):
        """Configure Google OAuth client"""
        self.oauth.register(
            name='google',
            client_id=settings.GOOGLE_CLIENT_ID,
            client_secret=settings.GOOGLE_CLIENT_SECRET,
            server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
            client_kwargs={
                'scope': 'openid email profile',
                'prompt': 'select_account',
            }
        )
    
    async def get_google_user_info(self, token: Dict) -> Optional[Dict]:
        """
        Get user information from Google using the access token
        Returns dict with: email, name, picture, sub (Google ID)
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    'https://www.googleapis.com/oauth2/v3/userinfo',
                    headers={'Authorization': f"Bearer {token['access_token']}"}
                )
                
                if response.status_code == 200:
                    return response.json()
                return None
        except Exception as e:
            print(f"Error fetching Google user info: {e}")
            return None
    
    def get_authorization_url(self, redirect_uri: str) -> tuple[str, str]:
        """
        Generate Google OAuth authorization URL
        Returns: (authorization_url, state)
        """
        google = self.oauth.create_client('google')
        authorization_url, state = google.create_authorization_url(
            'https://accounts.google.com/o/oauth2/v2/auth',
            redirect_uri=redirect_uri,
            access_type='offline',
        )
        return authorization_url, state


oauth_service = OAuthService()
