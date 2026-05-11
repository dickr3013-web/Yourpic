from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select
from datetime import datetime
from ..database import get_session
from ..models import User
from ..auth import (
    verify_password, get_password_hash, 
    create_access_token, create_refresh_token, 
    get_current_user, SECRET_KEY, ALGORITHM
)
from jose import jwt, JWTError
import random
import string
import uuid
from ..schemas import UserCreate, UserResponse, Token

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

def generate_unique_code():
    return "FRAME-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=6))

def detect_operator(phone: str):
    # Base logic for operator detection (example for Cameroon/West Africa)
    if phone.startswith("+237"):
        phone = phone[4:]
    elif phone.startswith("00237"):
        phone = phone[5:]
    
    if phone.startswith(("69", "655", "656", "657", "658", "659")):
        return "Orange"
    if phone.startswith(("67", "650", "651", "652", "653", "654", "68")):
        return "MTN"
    return "Autre"

@router.post("/register", response_model=UserResponse)
async def register(user_data: UserCreate, session: Session = Depends(get_session)):
    # Check if user exists by email or phone
    if user_data.email:
        existing_email = session.exec(select(User).where(User.email == user_data.email)).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")
    
    if user_data.phone:
        existing_phone = session.exec(select(User).where(User.phone == user_data.phone)).first()
        if existing_phone:
            raise HTTPException(status_code=400, detail="Ce numéro de téléphone est déjà utilisé")
    
    # Create user
    db_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        phone=user_data.phone,
        password_hash=get_password_hash(user_data.password),
        role="client"
    )
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user

@router.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    # Login with email or phone
    user = session.exec(
        select(User).where(
            (User.email == form_data.username) | (User.phone == form_data.username)
        )
    ).first()
    
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identifiants incorrects",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if user.banned:
        raise HTTPException(status_code=403, detail="Votre compte est bloqué par l'administrateur")

    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    user.updated_at = datetime.utcnow()
    # Note: refresh_token storage logic can be added if needed in models
    session.add(user)
    session.commit()
    session.refresh(user)
    
    return {
        "access_token": access_token, 
        "refresh_token": refresh_token, 
        "token_type": "bearer",
        "user": user
    }

@router.post("/refresh")
async def refresh_access_token(refresh_token: str, session: Session = Depends(get_session)):
    try:
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Token de rafraîchissement invalide")
        email: str = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token de rafraîchissement expiré")
    
    user = session.exec(select(User).where(User.email == email)).first()
    if not user or user.refresh_token != refresh_token:
        raise HTTPException(status_code=401, detail="Utilisateur non trouvé ou token révoqué")
    
    new_access_token = create_access_token(data={"sub": user.email})
    return {"access_token": new_access_token, "token_type": "bearer"}

