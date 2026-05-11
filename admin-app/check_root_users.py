import sqlite3
import os

db_path = r"C:\xampp\htdocs\Dossier Admin\custom-frame\react-version\custom_frame.db"

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [t[0] for t in cursor.fetchall()]
    print(f"Tables in {db_path}: {tables}")
    
    for t in ['user', 'users']:
        if t in tables:
            cursor.execute(f"SELECT count(*) FROM `{t}`")
            count = cursor.fetchone()[0]
            print(f"Table '{t}' has {count} rows")
except Exception as e:
    print(f"Error: {e}")
finally:
    conn.close()
