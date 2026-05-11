"""
Fix admin login: create/update admin@framestore.com with Admin@123
Uses the app's own bcrypt directly (same as security.py)
"""
import sqlite3
import bcrypt
import os

db_path = r'C:\xampp\htdocs\Dossier Admin\custom-frame\custom_frame.db'

NEW_EMAIL = "admin@framestore.com"
NEW_PASSWORD = "Admin@123"

# Hash using exact same method as security.py
NEW_HASH = bcrypt.hashpw(
    NEW_PASSWORD.encode("utf-8"),
    bcrypt.gensalt(rounds=10)
).decode("utf-8")

print(f"Generated hash: {NEW_HASH[:30]}...")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if admin@framestore.com already exists
cursor.execute("SELECT id FROM user WHERE email = ?", (NEW_EMAIL,))
existing = cursor.fetchone()

if existing:
    cursor.execute(
        "UPDATE user SET hashed_password = ?, role = 'admin', is_superuser = 1, is_active = 1 WHERE email = ?",
        (NEW_HASH, NEW_EMAIL)
    )
    print(f"Updated existing account: {NEW_EMAIL}")
else:
    # Insert new admin - find the column names first
    cursor.execute("PRAGMA table_info(user)")
    columns = [col[1] for col in cursor.fetchall()]
    print(f"User table columns: {columns}")
    
    cursor.execute(
        """INSERT INTO user (email, hashed_password, full_name, role, is_superuser, is_active, created_at)
           VALUES (?, ?, 'Administrateur', 'admin', 1, 1, datetime('now'))""",
        (NEW_EMAIL, NEW_HASH)
    )
    print(f"Created new admin account: {NEW_EMAIL}")

conn.commit()

# Verify password
cursor.execute("SELECT hashed_password FROM user WHERE email = ?", (NEW_EMAIL,))
row = cursor.fetchone()
if row:
    ok = bcrypt.checkpw(NEW_PASSWORD.encode("utf-8"), row[0].encode("utf-8"))
    print(f"\nPassword verification: {'SUCCESS' if ok else 'FAILED'}")

# Show all users
cursor.execute("SELECT id, email, full_name, role, is_superuser, is_active FROM user")
users = cursor.fetchall()
print("\nAll users:")
for u in users:
    print(f"  ID={u[0]}, email={u[1]}, name={u[2]}, role={u[3]}, superuser={u[4]}, active={u[5]}")

conn.close()
print("\nDone!")
