"""Authentication middleware and dependencies."""
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2AuthorizationCodeBearer
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
import logging
from config import settings

logger = logging.getLogger(__name__)

# Convert scopes list to dict for OAuth2AuthorizationCodeBearer
SCOPES_DICT = {scope: scope for scope in settings.google_scopes}

oauth2_scheme = OAuth2AuthorizationCodeBearer(
    authorizationUrl="https://accounts.google.com/o/oauth2/auth",
    tokenUrl="https://oauth2.googleapis.com/token",
    scopes=SCOPES_DICT
)


def get_credentials(token: str = Depends(oauth2_scheme)) -> Credentials:
    """Get and refresh Google credentials.
    
    Args:
        token: OAuth2 access token
        
    Returns:
        Credentials: Google OAuth2 credentials
        
    Raises:
        HTTPException: If credentials are invalid or expired
    """
    try:
        creds = Credentials(token=token)
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
        return creds
    except Exception as e:
        logger.error(f"Credential refresh failed: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid or expired credentials")
