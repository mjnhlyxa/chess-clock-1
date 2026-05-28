import secrets
from datetime import datetime
from bson import ObjectId
from db.mongodb import get_db


def generate_room_code() -> str:
    return "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6))


async def create_room(name: str, is_private: bool = False) -> dict:
    db = get_db()
    code = generate_room_code()

    room_doc = {
        "name": name,
        "code": code,
        "is_private": is_private,
        "players": [],
        "game_id": None,
        "status": "WAITING",
        "created_at": datetime.utcnow(),
    }

    result = await db.rooms.insert_one(room_doc)
    room_doc["_id"] = result.inserted_id
    return room_doc


async def get_room_by_code(code: str) -> dict | None:
    db = get_db()
    return await db.rooms.find_one({"code": code.upper()})


async def get_room_by_id(room_id: str) -> dict | None:
    db = get_db()
    try:
        return await db.rooms.find_one({"_id": ObjectId(room_id)})
    except:
        return None


async def get_public_rooms(status: str = "WAITING", limit: int = 20) -> list[dict]:
    db = get_db()
    cursor = db.rooms.find({"is_private": False, "status": status}).limit(limit)
    return await cursor.to_list(length=limit)


async def join_room(room_id: str, player_id: str, player_name: str) -> dict | None:
    db = get_db()

    room = await db.rooms.find_one({"_id": ObjectId(room_id)})
    if not room:
        return None

    if len(room.get("players", [])) >= 2:
        return None

    # Check if player already in room
    for p in room.get("players", []):
        if p["id"] == player_id:
            return room

    # Assign white to first player, black to second
    is_white = len(room.get("players", [])) == 0

    new_player = {
        "id": player_id,
        "name": player_name,
        "is_white": is_white,
        "connected": True,
        "joined_at": datetime.utcnow(),
    }

    await db.rooms.update_one(
        {"_id": ObjectId(room_id)},
        {
            "$push": {"players": new_player},
            "$set": {"status": "PLAYING" if len(room.get("players", [])) >= 1 else "WAITING"},
        }
    )

    return await db.rooms.find_one({"_id": ObjectId(room_id)})


async def update_room_status(room_id: str, status: str) -> bool:
    db = get_db()
    result = await db.rooms.update_one(
        {"_id": ObjectId(room_id)},
        {"$set": {"status": status}}
    )
    return result.modified_count > 0


async def set_room_game_id(room_id: str, game_id: str) -> bool:
    db = get_db()
    result = await db.rooms.update_one(
        {"_id": ObjectId(room_id)},
        {"$set": {"game_id": game_id}}
    )
    return result.modified_count > 0
