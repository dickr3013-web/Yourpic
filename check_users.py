import sqlite3
import os

db_path = r"c:\xampp\htdocs\Dossier Admin\custom-frame\custom_frame.db"

if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    # Try another location
    db_path = r"c:\xampp\htdocs\Dossier Admin\custom-frame\client-app\backend\custom_frame.db"
    
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, email, role FROM user")
        users = cursor.fetchall()
        print("Users in DB:")
        for u in users:
            print(f"ID: {u[0]}, Email: {u[1]}, Role: {u[2]}")
    except Exception as e:
        print(f"Error reading DB: {e}")
    finally:
        conn.close()
else:
    print("Database file still not found.")
