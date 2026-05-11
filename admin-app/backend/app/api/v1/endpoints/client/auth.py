from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.db.database import get_session
from app.models.models import User
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token, ALGORITHM
from app.core.config import settings
from app.schemas.schemas import UserCreate, UserOut, Token, TokenPayload, UserGoogleAuth
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from google.oauth2 import id_token
from google.auth.transport import requests
from jose import jwt, JWTError

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"/api/v1/auth/login")

def get_current_user(
    session: Session = Depends(get_session), token: str = Depends(oauth2_scheme)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        token_data = TokenPayload(sub=int(user_id))
    except (JWTError, ValueError):
        raise credentials_exception
    user = session.get(User, token_data.sub)
    if user is None:
        raise credentials_exception
    return user

@router.post("/register", response_model=UserOut)
def register(user_in: UserCreate, session: Session = Depends(get_session)):
    print(f"Registering user: {user_in.email}") # Debug log
    user = session.exec(select(User).where(User.email == user_in.email)).first()
    if user:
        print(f"User already exists: {user_in.email}")
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    db_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        phone_number=user_in.phone_number,
        role="client"
    )
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    print(f"User registered successfully: {db_user.id}")
    return db_user

@router.post("/login", response_model=Token)
@router.post("/token", response_model=Token)
def login(
    session: Session = Depends(get_session),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    print(f"Login attempt for: {form_data.username}") # Debug log
    user = session.exec(select(User).where(User.email == form_data.username)).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        print("Login failed: Incorrect credentials")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)
    print("Login successful: Token generated")
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "refresh_token": refresh_token,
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
        
        if not user:
            # Create a new user if not found
            # Use a random password since they log in via Google
            import secrets
            db_user = User(
                email=email,
                hashed_password=get_password_hash(secrets.token_urlsafe(32)),
                full_name=full_name,
                is_active=True
            )
            session.add(db_user)
            session.commit()
            session.refresh(db_user)
            user = db_user
            print(f"New user created via Google: {email}")
        else:
            print(f"Existing user logged in via Google: {email}")

        access_token = create_access_token(subject=user.id)
        return {"access_token": access_token, "token_type": "bearer"}

    except ValueError as e:
        # Invalid token
        print(f"Invalid Google token: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token",
        )
@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
