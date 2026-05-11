from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from app.db.database import get_session
from app.models.models import Category
from app.schemas.schemas import CategoryCreate, CategoryOut

router = APIRouter()

# -------------------------------------------------------------------
# Test endpoint: verifies that the router is mounted and reachable
# -------------------------------------------------------------------
@router.get("/test", tags=["Categories"])
def categories_test():
    return {"message": "Categories router is alive"}

# -------------------------------------------------------------------
# GET all categories
# -------------------------------------------------------------------
@router.get("", response_model=List[CategoryOut])
def get_categories(session: Session = Depends(get_session)):
    try:
        categories = session.exec(select(Category)).all()
        return categories
    except Exception as e:
        # Log the error and return an empty list or raise HTTPException
        print(f"Error fetching categories: {e}")
        raise HTTPException(status_code=500, detail="Database error")

# -------------------------------------------------------------------
# GET one category
# -------------------------------------------------------------------
@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: int, session: Session = Depends(get_session)):
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

# -------------------------------------------------------------------
# POST create category (admin only – but we keep it for completeness)
# -------------------------------------------------------------------
@router.post("", response_model=CategoryOut)
def create_category(category_in: CategoryCreate, session: Session = Depends(get_session)):
    db_category = Category.model_validate(category_in)
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

# -------------------------------------------------------------------
# PUT update category
# -------------------------------------------------------------------
@router.put("/{category_id}", response_model=CategoryOut)
def update_category(category_id: int, category_in: CategoryCreate, session: Session = Depends(get_session)):
    db_category = session.get(Category, category_id)
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    category_data = category_in.dict(exclude_unset=True)
    for key, value in category_data.items():
        setattr(db_category, key, value)
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

# -------------------------------------------------------------------
# DELETE category
# -------------------------------------------------------------------
@router.delete("/{category_id}")
def delete_category(category_id: int, session: Session = Depends(get_session)):
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    session.delete(category)
    session.commit()
    return {"status": "success"}