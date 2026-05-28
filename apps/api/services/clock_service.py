import time
from datetime import datetime
from bson import ObjectId
from db.mongodb import get_db


def generate_game_id() -> str:
    return str(ObjectId())


async def create_game(room_id: str, player_id: str, player_name: str, time_control: dict) -> dict:
    db = get_db()
    game_id = generate_game_id()

    # Check if room has another player to determine is_white
    room = await db.rooms.find_one({"code": room_id}) or await db.rooms.find_one({"_id": ObjectId(room_id)})
    is_white = True
    if room and len(room.get("players", [])) > 0:
        is_white = False

    game_doc = {
        "_id": game_id,
        "room_id": str(room_id),
        "time_control": time_control,
        "players": [{
            "id": player_id,
            "name": player_name,
            "is_white": is_white,
            "connected": True,
        }],
        "clock_state": {
            "active_player": None,
            "white_time_ms": time_control.get("initial", 300000),
            "black_time_ms": time_control.get("initial", 300000),
            "move_count": 0,
            "last_switch_ms": None,
            "status": "WAITING",
        },
        "result": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    await db.games.insert_one(game_doc)
    return game_doc


async def get_game_by_id(game_id: str) -> dict | None:
    db = get_db()
    try:
        return await db.games.find_one({"_id": game_id})
    except:
        return None


async def get_game_by_room(room_id: str) -> dict | None:
    db = get_db()
    return await db.games.find_one({"room_id": str(room_id)})


async def switch_clock(game_id: str, player_id: str, timestamp: int) -> dict | None:
    db = get_db()
    game = await db.games.find_one({"_id": game_id})
    if not game:
        return None

    clock = game["clock_state"]
    if clock["status"] != "RUNNING":
        return None

    # Check which player is active
    if clock["active_player"] is None:
        return None

    tc = game["time_control"]
    elapsed = timestamp - (clock["last_switch_ms"] or timestamp)

    # Update the time for the active player
    new_clock = {**clock}
    if clock["active_player"] == 0:
        new_clock["white_time_ms"] = max(0, clock["white_time_ms"] - elapsed)
        if tc.get("type") == "FISCHER":
            new_clock["white_time_ms"] += tc.get("increment", 0)
        new_clock["active_player"] = 1
    else:
        new_clock["black_time_ms"] = max(0, clock["black_time_ms"] - elapsed)
        if tc.get("type") == "FISCHER":
            new_clock["black_time_ms"] += tc.get("increment", 0)
        new_clock["active_player"] = 0

    new_clock["move_count"] = clock["move_count"] + 1
    new_clock["last_switch_ms"] = timestamp

    # Check for flag
    flagged = None
    if new_clock["active_player"] == 0 and new_clock["white_time_ms"] <= 0:
        flagged = 1
        new_clock["status"] = "FINISHED"
    elif new_clock["active_player"] == 1 and new_clock["black_time_ms"] <= 0:
        flagged = 0
        new_clock["status"] = "FINISHED"

    result = None
    if flagged is not None:
        result = {"winner": flagged, "reason": "TIME"}

    await db.games.update_one(
        {"_id": game_id},
        {"$set": {"clock_state": new_clock, "result": result, "updated_at": datetime.utcnow()}}
    )

    return {
        "clock_state": new_clock,
        "result": result,
    }


async def pause_clock(game_id: str, timestamp: int) -> dict | None:
    db = get_db()
    game = await db.games.find_one({"_id": game_id})
    if not game:
        return None

    clock = game["clock_state"]
    if clock["status"] != "RUNNING":
        return None

    # Calculate current time and save
    elapsed = timestamp - (clock["last_switch_ms"] or timestamp)
    new_clock = {**clock}

    if clock["active_player"] == 0:
        new_clock["white_time_ms"] = max(0, clock["white_time_ms"] - elapsed)
    else:
        new_clock["black_time_ms"] = max(0, clock["black_time_ms"] - elapsed)

    new_clock["status"] = "PAUSED"

    await db.games.update_one(
        {"_id": game_id},
        {"$set": {"clock_state": new_clock, "updated_at": datetime.utcnow()}}
    )

    return {"clock_state": new_clock}


async def resume_clock(game_id: str, timestamp: int) -> dict | None:
    db = get_db()
    game = await db.games.find_one({"_id": game_id})
    if not game:
        return None

    clock = game["clock_state"]
    if clock["status"] != "PAUSED":
        return None

    new_clock = {**clock, "status": "RUNNING", "last_switch_ms": timestamp}

    await db.games.update_one(
        {"_id": game_id},
        {"$set": {"clock_state": new_clock, "updated_at": datetime.utcnow()}}
    )

    return {"clock_state": new_clock}


async def reset_game(game_id: str) -> dict | None:
    db = get_db()
    game = await db.games.find_one({"_id": game_id})
    if not game:
        return None

    tc = game["time_control"]
    new_clock = {
        "active_player": None,
        "white_time_ms": tc.get("initial", 300000),
        "black_time_ms": tc.get("initial", 300000),
        "move_count": 0,
        "last_switch_ms": None,
        "status": "WAITING",
    }

    await db.games.update_one(
        {"_id": game_id},
        {"$set": {"clock_state": new_clock, "result": None, "updated_at": datetime.utcnow()}}
    )

    return {"success": True}


async def flag_game(game_id: str, player_id: str) -> dict | None:
    db = get_db()
    game = await db.games.find_one({"_id": game_id})
    if not game:
        return None

    clock = game["clock_state"]
    players = game["players"]

    # Determine winner based on which player ran out of time
    winner = None
    if players:
        for p in players:
            if p.get("is_white"):
                winner = 0
            else:
                winner = 1

    new_clock = {**clock, "status": "FINISHED"}
    result = {"winner": winner, "reason": "TIME"}

    await db.games.update_one(
        {"_id": game_id},
        {"$set": {"clock_state": new_clock, "result": result, "updated_at": datetime.utcnow()}}
    )

    return {"success": True, "result": result, "clock_state": new_clock}
