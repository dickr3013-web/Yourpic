import sqlite3
from datetime import datetime
import os

def dump_orders():
    paths = [
        '../custom_frame.db',
        '../backend/custom_frame.db'
    ]
    
    with open('orders_dump.txt', 'w') as f:
        f.write(f"Dump at {datetime.now()}\n")
        for path in paths:
            abs_path = os.path.abspath(path)
            f.write(f"\nChecking: {abs_path}\n")
            if not os.path.exists(abs_path):
                f.write("Does not exist\n")
                continue
                
            try:
                conn = sqlite3.connect(path)
                cursor = conn.cursor()
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
                tables = [t[0] for t in cursor.fetchall()]
                f.write(f"Tables: {tables}\n")
                
                for table_name in ['orders', 'order']:
                    if table_name in tables:
                        cursor.execute(f"SELECT count(*) FROM `{table_name}`")
                        count = cursor.fetchone()[0]
                        f.write(f"Table '{table_name}' has {count} rows\n")
                        if count > 0:
                            # Try to get columns
                            cursor.execute(f"PRAGMA table_info(`{table_name}`)")
                            cols = [c[1] for c in cursor.fetchall()]
                            f.write(f"  Columns: {cols}\n")
                            
                            # Use available columns to dump
                            select_cols = []
                            for c in ['id', 'total', 'created_at', 'order_status', 'status']:
                                if c in cols: select_cols.append(c)
                            
                            if select_cols:
                                cursor.execute(f"SELECT {', '.join(select_cols)} FROM `{table_name}` ORDER BY 1 DESC LIMIT 3")
                                for r in cursor.fetchall():
                                    f.write(f"    {r}\n")
                conn.close()
            except Exception as e:
                f.write(f"Error checking {path}: {str(e)}\n")

if __name__ == "__main__":
    dump_orders()
