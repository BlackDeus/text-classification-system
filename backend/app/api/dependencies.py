from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jwt import InvalidTokenError
from app.db.session import get_db
from app.models import User
from app.core.security import decode_token

bearer = HTTPBearer(auto_error=False)

def current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)):
    error = HTTPException(401, 'Недійсний або відсутній токен', headers={'WWW-Authenticate': 'Bearer'})
    if credentials is None:
        raise error
    try:
        user_id = decode_token(credentials.credentials)
    except (InvalidTokenError, ValueError, TypeError, OverflowError):
        raise error
    if not 0 < user_id < 2**63:
        raise error
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise error
    return user

def require_roles(*roles):
    def dependency(user: User = Depends(current_user)):
        if user.role.code not in roles:
            raise HTTPException(403, 'Недостатньо прав доступу')
        return user
    return dependency
