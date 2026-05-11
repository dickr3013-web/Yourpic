
from sqlmodel import create_engine, select, Session
from app.core.config import settings
import sqlite3

def check_tables():
    conn = sqlite3.connect("custom_frame.db")
    cursor = conn.cursor()
    
    tables = ['category', 'frame', 'product']
    for table in tables:
        print(f"\nColumns for {table}:")
        cursor.execute(f"PRAGMA table_info({table})")
        cols = cursor.fetchall()
        for col in cols:
            print(col)
    
    conn.close()

if __name__ == "__main__":
    check_tables()
