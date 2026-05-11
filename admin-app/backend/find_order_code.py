import sqlite3
db = '../../custom_frame.db'
c = sqlite3.connect(db).cursor()
c.execute("SELECT name, sql FROM sqlite_master WHERE type='table'")
for row in c.fetchall():
    if 'order_code' in row[1].lower():
        print(f"Table {row[0]} has order_code")
