import sqlite3
import os

db_path = 'c:/xampp/htdocs/Dossier Admin/custom-frame/react-version/admin-app/backend/custom_frame.db'
if not os.path.exists(db_path):
    print(f"Error: {db_path} does not exist.")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute('SELECT COUNT(*) FROM "order"')
    total_orders = cursor.fetchone()[0]
    print(f"Total orders: {total_orders}")

    cursor.execute('SELECT created_at, total_amount, status FROM "order" ORDER BY created_at DESC LIMIT 5')
    rows = cursor.fetchall()
    print("Recent orders:")
    for row in rows:
        print(row)

    cursor.execute('SELECT COUNT(*) FROM "user"')
    total_users = cursor.fetchone()[0]
    print(f"Total users: {total_users}")

    cursor.execute('SELECT COUNT(*) FROM "payment"')
    total_payments = cursor.fetchone()[0]
    print(f"Total payments: {total_payments}")

except Exception as e:
    print(f"Error: {e}")

conn.close()
