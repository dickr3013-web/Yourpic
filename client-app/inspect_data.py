import sqlite3
import os

db_path = r'c:\xampp\htdocs\Dossier Admin\custom-frame\react-version\client-app\custom_frame.db'
if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute('SELECT * FROM "order";')
    rows = cursor.fetchall()
    print(f"Total orders: {len(rows)}")
    for row in rows:
        print(row)
except Exception as e:
    print(f"Error querying 'order' table: {e}")

try:
    cursor.execute('SELECT id, email, full_name FROM "user";')
    users = cursor.fetchall()
    print(f"\nTotal users: {len(users)}")
    for user in users:
        print(user)
except Exception as e:
    print(f"Error querying 'user' table: {e}")

conn.close()
