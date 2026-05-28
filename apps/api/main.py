from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import CORS_ORIGIN
from db.mongodb import connect_db, close_db
from routers import rooms, games, tournaments, websocket


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_db()
    yield
    # Shutdown
    await close_db()


app = FastAPI(
    title="Chess Clock API",
    description="Backend API for Chess Clock web application",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[CORS_ORIGIN, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(rooms.router)
app.include_router(games.router)
app.include_router(tournaments.router)
app.include_router(websocket.router)


@app.get("/")
async def root():
    return {"message": "Chess Clock API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}
