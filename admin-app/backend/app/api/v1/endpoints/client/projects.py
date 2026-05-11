from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlmodel import Session, select
from typing import List, Optional
from app.db.database import get_session
from app.models.models import Project, ProjectPhoto, User, Product
from app.schemas.schemas import ProjectCreate, ProjectOut, ProjectPhotoOut
from app.api.v1.endpoints.client.auth import get_current_user
from app.services.image_service import ImageService
import json

router = APIRouter()

@router.post("/", response_model=ProjectOut)
def create_project(
    project_in: ProjectCreate, 
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_project = Project(
        user_id=current_user.id,
        name=project_in.name,
        type=project_in.type,
        model_id=project_in.model_id,
        status="draft"
    )
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project

@router.get("/", response_model=List[ProjectOut])
def get_user_projects(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    projects = session.exec(select(Project).where(Project.user_id == current_user.id)).all()
    return projects

@router.get("/{project_id}", response_model=ProjectOut)
def get_project(
    project_id: int, 
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.post("/{project_id}/photos", response_model=ProjectPhotoOut)
async def add_photo_to_project(
    project_id: int,
    image: UploadFile = File(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Save the image
    file_path = await ImageService.save_upload(image)
    
    # Get image info
    width, height = ImageService.get_image_info(file_path)
    
    # Calculate quality score (basic version: 1-10 based on resolution)
    # 300 DPI at 10x15cm (~4x6in) is roughly 1200x1800 px
    score = 10 if width >= 1800 and height >= 1200 else 5
    quality_label = "OK" if score >= 7 else "Low"

    db_photo = ProjectPhoto(
        project_id=project.id,
        file_path=file_path,
        original_name=image.filename,
        quality_score=score,
        quality_label=quality_label
    )
    session.add(db_photo)
    session.commit()
    session.refresh(db_photo)
    return db_photo

@router.delete("/{project_id}/photos/{photo_id}")
def delete_photo(
    project_id: int,
    photo_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
    
    photo = session.get(ProjectPhoto, photo_id)
    if not photo or photo.project_id != project.id:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    session.delete(photo)
    session.commit()
    return {"message": "Photo deleted"}
