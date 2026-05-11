from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from app.db.database import get_session
from app.models.models import Frame, FrameImage
from app.schemas.schemas import FrameCreate, FrameOut

router = APIRouter()

@router.get("", response_model=List[FrameOut])
def get_frames(
    category_id: int = None,
    session: Session = Depends(get_session)
):
    statement = select(Frame)
    if category_id:
        statement = statement.where(Frame.category_id == category_id)
    frames = session.exec(statement).all()
    return frames

@router.get("/{frame_id}", response_model=FrameOut)
def get_frame(frame_id: int, session: Session = Depends(get_session)):
    frame = session.get(Frame, frame_id)
    if not frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    return frame

@router.post("", response_model=FrameOut)
def create_frame(frame_in: FrameCreate, session: Session = Depends(get_session)):
    db_frame = Frame.model_validate(frame_in)
    session.add(db_frame)
    session.commit()
    session.refresh(db_frame)
    return db_frame

@router.put("/{frame_id}", response_model=FrameOut)
def update_frame(frame_id: int, frame_in: FrameCreate, session: Session = Depends(get_session)):
    db_frame = session.get(Frame, frame_id)
    if not db_frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    frame_data = frame_in.dict(exclude_unset=True)
    for key, value in frame_data.items():
        setattr(db_frame, key, value)
    session.add(db_frame)
    session.commit()
    session.refresh(db_frame)
    return db_frame

@router.delete("/{frame_id}")
def delete_frame(frame_id: int, session: Session = Depends(get_session)):
    frame = session.get(Frame, frame_id)
    if not frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    session.delete(frame)
    session.commit()
    return {"status": "success"}

# --- Gestion des Images de Cadres ---

@router.post("/{frame_id}/images")
def add_frame_image(
    frame_id: int, 
    url: str, 
    is_placeholder: bool = False,
    session: Session = Depends(get_session)
):
    frame = session.get(Frame, frame_id)
    if not frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    
    db_image = FrameImage(frame_id=frame_id, url=url, is_placeholder=is_placeholder)
    session.add(db_image)
    session.commit()
    return db_image
