from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlmodel import Session, select
from sqlalchemy.orm import selectinload
from typing import List
from app.db.database import get_session
from app.models.models import User, Project, ProjectPhoto
from app.schemas.schemas import ProjectCreate, ProjectOut
from app.api.v1.endpoints.client.auth import get_current_user
from app.services.image_service import ImageService
from datetime import datetime

router = APIRouter()

@router.post("", response_model=ProjectOut)
def create_project(
    project_in: ProjectCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_project = Project(
        user_id=current_user.id,
        frame_id=project_in.frame_id,
        name=project_in.name,
        data=project_in.data,
        status="draft"
    )
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project

@router.get("", response_model=List[ProjectOut])
def get_my_projects(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    return session.exec(
        select(Project)
        .where(Project.user_id == current_user.id)
        .options(selectinload(Project.photos))
        .order_by(Project.created_at.desc())
    ).all()

@router.get("/{project_id}", response_model=ProjectOut)
def get_project(
    project_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.exec(
        select(Project)
        .where(Project.id == project_id)
        .options(selectinload(Project.photos))
    ).first()
    
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    return project

@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    # Delete related photos to prevent foreign key constraint violations
    for photo in project.photos:
        session.delete(photo)
        
    session.delete(project)
    session.commit()
    return {"status": "success"}

@router.post("/{project_id}/photos")
async def upload_project_photo(
    project_id: int,
    file: UploadFile = File(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    file_path = await ImageService.save_upload(file)
    
    # Get current max position
    photos = session.exec(select(ProjectPhoto).where(ProjectPhoto.project_id == project_id)).all()
    next_pos = len(photos)
    
    db_photo = ProjectPhoto(
        project_id=project_id,
        file_path=file_path,
        position=next_pos
    )
    session.add(db_photo)
    session.commit()
    session.refresh(db_photo)
    return db_photo
