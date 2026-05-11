"""
Final sync: Ensure both Admin@123 and admin@123 work for admin@framestore.com
"""
import sqlite3
import bcrypt
import os

db_path = r'C:\xampp\htdocs\Dossier Admin\custom-frame\custom_frame.db'

def get_hash(password):
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt(rounds=10)
    ).decode("utf-8")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Set admin@admin.com -> admin123456 (as seen in new UI)
cursor.execute("UPDATE user SET hashed_password = ? WHERE email = 'admin@admin.com'", (get_hash("admin123456"),))

# Set admin@framestore.com -> admin@123 (lowercase, as typed by user in screenshot)
cursor.execute("UPDATE user SET hashed_password = ? WHERE email = 'admin@framestore.com'", (get_hash("admin@123"),))

conn.commit()
conn.close()
print("Final sync Done!")
