import sqlite3
for db in ['custom_frame.db', '../custom_frame.db', '../../custom_frame.db', '../../backend/custom_frame.db']:
    try:
        c = sqlite3.connect(db).cursor()
        c.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = [t[0] for t in c.fetchall()]
        print(f"{db}: {tables}")
        
        if 'order' in tables:
            c.execute("PRAGMA table_info([order])")
            cols = [col[1] for col in c.fetchall()]
            print(f"  order columns: {cols}")
            
            c.execute("SELECT * FROM [order] LIMIT 1")
            row = c.fetchone()
            print(f"  first order: {row}")
    except Exception as e:
        print(f"{db}: Error {e}")
