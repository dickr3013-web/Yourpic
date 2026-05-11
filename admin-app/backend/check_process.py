import psutil
import os

pid = 19788
try:
    p = psutil.Process(pid)
    print(f"PID: {pid}")
    print(f"NAME: {p.name()}")
    print(f"CWD: {p.cwd()}")
    print(f"CMDLINE: {p.cmdline()}")
    for f in p.open_files():
        if "main.py" in f.path:
            print(f"OPEN FILE: {f.path}")
except Exception as e:
    print(f"Error: {e}")
