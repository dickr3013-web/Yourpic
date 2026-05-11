import sqlite3
import os

def check_counts():
    paths = [
        '../custom_frame.db',
        '../backend/custom_frame.db'
    ]
    
    for path in paths:
        abs_path = os.path.abspath(path)
        print(f"\nChecking: {abs_path}")
        if not os.path.exists(abs_path):
            print("Does not exist")
            continue
            
        try:
            conn = sqlite3.connect(path)
            cursor = conn.cursor()
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = [t[0] for t in cursor.fetchall()]
            
            for t in ['user', 'users', 'order', 'orders']:
                if t in tables:
                    cursor.execute(f"SELECT count(*) FROM `{t}`")
                    count = cursor.fetchone()[0]
                    print(f"Table '{t}' count: {count}")
            conn.close()
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    check_counts()
