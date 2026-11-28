from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models import User, Role
from app.schemas.auth import RegisterInput, LoginInput, UserOutput, TokenOutput
from app.core.security import hash_password, verify_password, create_token
from app.api.dependencies import current_user

router = APIRouter(prefix='/auth', tags=['Authentication'])
DUMMY_HASH = hash_password('dummy-password-not-used-for-login')

def serialize_user(user):
    return UserOutput(id=user.id, email=user.email, full_name=user.full_name, role=user.role.code, is_active=user.is_active)

@router.post('/register', response_model=UserOutput, status_code=201)
def register(data: RegisterInput, db: Session = Depends(get_db)):
    email = str(data.email).lower()
    role = db.scalar(select(Role).where(Role.code == 'user'))
    if role is None:
        raise HTTPException(503, 'Довідник ролей недоступний')
    user = User(email=email, full_name=data.full_name, password_hash=hash_password(data.password), role_id=role.id)
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Не вдалося зареєструвати обліковий запис')
    db.refresh(user)
    return serialize_user(user)

@router.post('/login', response_model=TokenOutput)
def login(data: LoginInput, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(data.email).lower()))
    valid = verify_password(data.password, user.password_hash if user else DUMMY_HASH)
    if not valid or user is None or not user.is_active:
        raise HTTPException(401, 'Неправильна електронна пошта або пароль')
    return TokenOutput(access_token=create_token(user.id))

@router.get('/me', response_model=UserOutput)
def me(user: User = Depends(current_user)):
    return serialize_user(user)
