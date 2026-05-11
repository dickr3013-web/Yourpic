import sqlite3
import os

db_path = r'C:\xampp\htdocs\Dossier Admin\custom-frame\custom_frame.db'
print(f'DB exists: {os.path.exists(db_path)}')

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    print(f'Tables: {tables}')
    
    try:
        cursor.execute('SELECT id, email, full_name, role, is_superuser, is_active, hashed_password FROM user')
        users = cursor.fetchall()
        print(f'Users count: {len(users)}')
        for u in users:
            print(f'  ID={u[0]}, email={u[1]}, name={u[2]}, role={u[3]}, superuser={u[4]}, active={u[5]}, hash_prefix={str(u[6])[:30] if u[6] else None}')
    except Exception as e:
        print(f'Error querying users: {e}')
    
    conn.close()
else:
    print('DB file NOT FOUND!')
    for root, dirs, files in os.walk(r'C:\xampp\htdocs\Dossier Admin\custom-frame'):
        for f in files:
            if f.endswith('.db'):
                print(f'Found DB: {os.path.join(root, f)}')
