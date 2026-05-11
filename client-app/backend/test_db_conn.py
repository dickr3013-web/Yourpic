from sqlmodel import Session, create_engine, select
import os

# The URL from config.py
DATABASE_URL = "sqlite:///C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db"

engine = create_engine(DATABASE_URL)

try:
    with Session(engine) as session:
        # Try to count categories
        from sqlalchemy import text
        result = session.execute(text("SELECT count(*) FROM category")).scalar()
        print(f"Connection successful! Found {result} categories.")
except Exception as e:
    print(f"Connection failed: {e}")
