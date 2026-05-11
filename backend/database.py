from sqlmodel import SQLModel, create_engine, Session
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/custom_frame")

engine = create_engine(DATABASE_URL)

def get_session():
    with Session(engine) as session:
        yield session

from . import models

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
