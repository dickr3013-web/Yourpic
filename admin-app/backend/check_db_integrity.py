import os
import sqlite3

db_path = r"C:\xampp\htdocs\Dossier Admin\custom-frame\custom_frame.db"

def check_db():
    if not os.path.exists(db_path):
        print(f"Error: Database file not found at {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [row[0] for row in cursor.fetchall()]
    print(f"Tables in database: {tables}")
    
    expected = ['category', 'frame']
    for table in expected:
        if table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"Table '{table}' exists with {count} rows.")
        else:
            print(f"Table '{table}' MISSING!")
    
    conn.close()

if __name__ == "__main__":
    check_db()
