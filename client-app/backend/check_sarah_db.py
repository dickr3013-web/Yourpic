import sqlite3

def check_db():
    conn = sqlite3.connect('c:/xampp/htdocs/Dossier Admin/custom-frame/react-version/client-app/backend/custom_frame.db')
    cursor = conn.cursor()
    
    print("--- Categories ---")
    cursor.execute("SELECT * FROM category")
    categories = cursor.fetchall()
    for cat in categories:
        print(cat)
        
    print("\n--- Frames ---")
    cursor.execute("SELECT * FROM frame")
    frames = cursor.fetchall()
    for frame in frames:
        print(frame)
        
    conn.close()

if __name__ == "__main__":
    check_db()
