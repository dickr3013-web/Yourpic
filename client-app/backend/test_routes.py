import sys
import os
import traceback
sys.path.insert(0, os.getcwd())

try:
    from app.api.v1.api_router import api_router
    print('ROUTES:', [r.path for r in api_router.routes])
except Exception as e:
    traceback.print_exc()
