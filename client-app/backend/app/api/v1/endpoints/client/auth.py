from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select, or_
from app.db.database import get_session
from app.models.models import User, Notification
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token
from app.core.config import settings
from app.schemas.schemas import UserCreate, UserOut, Token, TokenPayload, UserGoogleAuth, NotificationOut
from typing import List
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from google.oauth2 import id_token
from google.auth.transport import requests
from jose import jwt, JWTError

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"/api/v1/auth/login")

def get_current_user(
    session: Session = Depends(get_session), token: str = Depends(oauth2_scheme)
) -> User:
    print(f"Validating token: {token[:10]}...") # Debug log
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        print(f"Decoding token with key start: {settings.SECRET_KEY[:4]}")
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Token validation failed: sub claim missing")
        token_data = TokenPayload(sub=int(user_id))
    except (JWTError, ValueError) as e:
        raise HTTPException(status_code=401, detail=f"Token validation failed: {str(e)}")
    
    user = session.get(User, token_data.sub)
    if user is None:
        raise HTTPException(status_code=401, detail=f"User ID {token_data.sub} not found in database")
    
    return user

@router.post("/register", response_model=UserOut)
def register(user_in: UserCreate, session: Session = Depends(get_session)):
    print(f"Registering user: {user_in.email}")
    user = session.exec(select(User).where(User.email == user_in.email)).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    
    # Generate unique code
    import random
    import string
    unique_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    
    db_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        phone_number=user_in.phone_number,
        unique_code=unique_code,
        role="client"
    )
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user

@router.post("/login", response_model=Token)
@router.post("/token", response_model=Token)
def login(
    session: Session = Depends(get_session),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    user = session.exec(select(User).where(or_(User.email == form_data.username, User.unique_code == form_data.username))).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "refresh_token": refresh_token, 
        "user": user
    }

@router.post("/refresh", response_model=Token)
def refresh_token(
    refresh_token: str,
    session: Session = Depends(get_session)
):
    try:
        payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    
    user = session.get(User, int(user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    access_token = create_access_token(subject=user.id)
    new_refresh_token = create_refresh_token(subject=user.id)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "refresh_token": new_refresh_token,
        "user": user
    }

@router.post("/google", response_model=Token)
def google_login(
    auth_data: UserGoogleAuth,
    session: Session = Depends(get_session)
):
    try:
        # Verify Google ID Token
        idinfo = id_token.verify_oauth2_token(
            auth_data.id_token, 
            requests.Request(), 
            settings.GOOGLE_CLIENT_ID
        )

        email = idinfo['email']
        full_name = idinfo.get('name')
        
        # Check if user exists
        user = session.exec(select(User).where(User.email == email)).first()
        
        # Generate unique code
        import random
        import string
        unique_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        
        if not user:
            # Create a new user if not found
            # Use a random password since they log in via Google
            import secrets
            db_user = User(
                email=email,
                hashed_password=get_password_hash(secrets.token_urlsafe(32)),
                full_name=full_name,
                unique_code=unique_code,
                is_active=True,
                role="client"
            )
            session.add(db_user)
            session.commit()
            session.refresh(db_user)
            user = db_user
            print(f"New user created via Google: {email}")
        else:
            print(f"Existing user logged in via Google: {email}")

        access_token = create_access_token(subject=user.id)
        return {
            "access_token": access_token, 
            "token_type": "bearer",
            "user": user
        }

    except ValueError as e:
        # Invalid token
        print(f"Invalid Google token: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token",
        )

@router.get("/notifications", response_model=List[NotificationOut])
def get_notifications(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    return session.exec(
        select(Notification)
        .where(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(20)
    ).all()
@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
