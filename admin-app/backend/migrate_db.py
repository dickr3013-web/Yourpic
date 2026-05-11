
import sqlite3
import os

def upgrade_db():
    db_path = "C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db"
    if not os.path.exists(db_path):
        print(f"DB not found at {db_path}")
        return
        
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Add substitution_photo_url to frame table
        cursor.execute("ALTER TABLE frame ADD COLUMN substitution_photo_url VARCHAR")
        print("Column substitution_photo_url added to frame table.")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("Column already exists.")
        else:
            print(f"Error adding column: {e}")
            
    conn.commit()
    conn.close()

if __name__ == "__main__":
    upgrade_db()
