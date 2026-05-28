from motor.motor_asyncio import AsyncIOMotorClient
from config import MONGODB_URL, MONGODB_DB

client: AsyncIOMotorClient = None
db = None


async def connect_db():
    global client, db
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[MONGODB_DB]

    # Create indexes
    await db.rooms.create_index("code", unique=True)
    await db.rooms.create_index([("is_private", 1), ("status", 1)])
    await db.games.create_index("room_id")
    await db.games.create_index([("clock_state.status", 1), ("created_at", -1)])
    await db.tournaments.create_index("code", unique=True)

    print(f"Connected to MongoDB: {MONGODB_DB}")


async def close_db():
    global client
    if client:
        client.close()


def get_db():
    return db
