# passenger_wsgi.py
from a2wsgi import ASGIMiddleware
from main import app  # <-- Make sure 'main.py' is your FastAPI file and 'app' is your FastAPI instance

# This creates the WSGI-compatible 'application' that Passenger needs
application = ASGIMiddleware(app)
