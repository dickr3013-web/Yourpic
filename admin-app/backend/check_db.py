import sqlite3

try:
    # Use the absolute path from settings
    conn = sqlite3.connect('C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db')
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    print(f"Tables: {tables}")
    
    cursor.execute("PRAGMA table_info(user);")
    columns = cursor.fetchall()
    print(f"User columns: {columns}")
    cursor.execute("SELECT id, email, full_name, is_superuser FROM user;")
    users = cursor.fetchall()
    print(f"Users: {users}")
    
    conn.close()
except Exception as e:
    print(f"Error: {e}")
