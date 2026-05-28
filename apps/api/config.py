import os
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://10.60.184.61:27017")
MONGODB_DB = os.getenv("MONGODB_DB", "chess_clock")
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:3000")
