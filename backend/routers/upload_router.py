from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
import shutil
import os
from ..auth import get_current_user
from ..models import User

router = APIRouter(prefix="/upload", tags=["upload"], dependencies=[Depends(get_current_user)])

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@router.post("/upload")
async def upload_file(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    file_extension = os.path.splitext(file.filename)[1]
    file_name = f"{current_user.id}_{os.urandom(8).hex()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {"file_path": file_path, "filename": file.filename}
