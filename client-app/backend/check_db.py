import sqlite3

try:
    conn = sqlite3.connect('custom_frame.db')
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    print(f"Tables: {tables}")
    
    cursor.execute("PRAGMA table_info(user);")
    columns = cursor.fetchall()
    print(f"User columns: {columns}")
    
    conn.close()
except Exception as e:
    print(f"Error: {e}")
