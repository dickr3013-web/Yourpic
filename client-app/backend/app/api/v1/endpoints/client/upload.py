from fastapi import APIRouter, Depends, UploadFile, File
from app.api.v1.endpoints.client.auth import get_current_user
from app.services.image_service import ImageService
from app.models.models import User

router = APIRouter()

@router.post("/upload")
async def upload_client_photo(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    # Enregistre le fichier et retourne le chemin
    file_path = await ImageService.save_upload(file)
    return {"file_path": file_path, "filename": file.filename}
