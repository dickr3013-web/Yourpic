"""
Unified Admin Fix: Update all admin accounts to use passwords from UI notes.
- admin@admin.com -> admin123456
- admin@framestore.com -> Admin@123 (to support both)
- admin@yourpic.com -> Admin@123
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

# 1. Update admin@admin.com to admin123456 (as seen in new UI)
admin_admin_hash = get_hash("admin123456")
cursor.execute(
    "UPDATE user SET hashed_password = ?, role = 'admin', is_superuser = 1, is_active = 1 WHERE email = 'admin@admin.com'",
    (admin_admin_hash,)
)
if cursor.rowcount == 0:
     cursor.execute(
        """INSERT INTO user (email, hashed_password, full_name, role, is_superuser, is_active, created_at)
           VALUES ('admin@admin.com', ?, 'Administrator', 'admin', 1, 1, datetime('now'))""",
        (admin_admin_hash,)
    )

# 2. Update admin@framestore.com to Admin@123 (old UI note)
admin_frame_hash = get_hash("Admin@123")
cursor.execute(
    "UPDATE user SET hashed_password = ?, role = 'admin', is_superuser = 1, is_active = 1 WHERE email = 'admin@framestore.com'",
    (admin_frame_hash,)
)

# 3. Update admin@yourpic.com to Admin@123
admin_yourpic_hash = get_hash("Admin@123")
cursor.execute(
    "UPDATE user SET hashed_password = ?, role = 'admin', is_superuser = 1, is_active = 1 WHERE email = 'admin@yourpic.com'",
    (admin_yourpic_hash,)
)

conn.commit()

# Verify all
cursor.execute("SELECT id, email, role, is_superuser FROM user WHERE role = 'admin'")
admins = cursor.fetchall()
print("Current Admin Users in DB:")
for a in admins:
    print(f"  ID={a[0]}, email={a[1]}, role={a[2]}, superuser={a[3]}")

conn.close()
print("\nDone! Syncing complete.")
