import sqlite3
import bcrypt

db_path = r'C:\xampp\htdocs\Dossier Admin\custom-frame\custom_frame.db'

def check_user(email):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, role, hashed_password FROM user WHERE email = ?", (email,))
    user = cursor.fetchone()
    conn.close()
    return user

email = 'admin@framestore.com'
user = check_user(email)
if user:
    print(f"User found: ID={user[0]}, Email={user[1]}, Role={user[2]}")
    # Check password 'admin@123'
    is_correct = bcrypt.checkpw('admin@123'.encode('utf-8'), user[3].encode('utf-8'))
    print(f"Password 'admin@123' correct? {is_correct}")
else:
    print(f"User {email} NOT found!")

# Also check admin@admin.com
user_admin = check_user('admin@admin.com')
if user_admin:
    print(f"User found: ID={user_admin[0]}, Email={user_admin[1]}, Role={user_admin[2]}")
    is_correct = bcrypt.checkpw('admin123456'.encode('utf-8'), user_admin[3].encode('utf-8'))
    print(f"Password 'admin123456' correct? {is_correct}")
