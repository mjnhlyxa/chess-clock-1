import secrets
from datetime import datetime
from bson import ObjectId
from db.mongodb import get_db


def generate_tournament_code() -> str:
    return "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6))


async def create_tournament(
    name: str,
    organizer_id: str,
    time_control: dict,
    format: str = "SWISS",
    max_players: int = 20,
) -> dict:
    db = get_db()
    code = generate_tournament_code()

    tournament_doc = {
        "name": name,
        "code": code,
        "organizer_id": organizer_id,
        "time_control": time_control,
        "format": format,
        "max_players": max_players,
        "players": [],
        "rounds": [],
        "status": "REGISTRATION",
        "created_at": datetime.utcnow(),
    }

    result = await db.tournaments.insert_one(tournament_doc)
    tournament_doc["_id"] = result.inserted_id
    return tournament_doc


async def get_tournament_by_id(tournament_id: str) -> dict | None:
    db = get_db()
    try:
        return await db.tournaments.find_one({"_id": ObjectId(tournament_id)})
    except:
        return None


async def get_tournament_by_code(code: str) -> dict | None:
    db = get_db()
    return await db.tournaments.find_one({"code": code.upper()})


async def get_public_tournaments(status: str | None = None, limit: int = 20) -> list[dict]:
    db = get_db()
    query = {"is_private": False}
    if status:
        query["status"] = status
    cursor = db.tournaments.find(query).limit(limit)
    return await cursor.to_list(length=limit)


async def register_player(tournament_id: str, player_id: str, player_name: str) -> dict | None:
    db = get_db()

    tournament = await db.tournaments.find_one({"_id": ObjectId(tournament_id)})
    if not tournament:
        return None

    if tournament["status"] != "REGISTRATION":
        return None

    if len(tournament.get("players", [])) >= tournament.get("max_players", 20):
        return None

    # Check if already registered
    for p in tournament.get("players", []):
        if p["id"] == player_id:
            return tournament

    new_player = {
        "id": player_id,
        "name": player_name,
        "rating": 1500,
        "score": 0.0,
        "status": "REGISTERED",
        "games_played": 0,
    }

    await db.tournaments.update_one(
        {"_id": ObjectId(tournament_id)},
        {"$push": {"players": new_player}}
    )

    return await db.tournaments.find_one({"_id": ObjectId(tournament_id)})


async def start_tournament(tournament_id: str) -> dict | None:
    db = get_db()

    tournament = await db.tournaments.find_one({"_id": ObjectId(tournament_id)})
    if not tournament:
        return None

    players = tournament.get("players", [])
    if len(players) < 2:
        return None

    # Swiss pairing - sort by score then rating
    sorted_players = sorted(players, key=lambda p: (-p["score"], -p["rating"]))

    # Create first round pairings
    pairings = []
    for i in range(0, len(sorted_players), 2):
        if i + 1 < len(sorted_players):
            pairings.append({
                "white": {"id": sorted_players[i]["id"], "name": sorted_players[i]["name"]},
                "black": {"id": sorted_players[i + 1]["id"], "name": sorted_players[i + 1]["name"]},
                "result": None,
                "game_id": None,
            })

    first_round = {
        "round_number": 1,
        "pairings": pairings,
        "status": "PENDING",
    }

    await db.tournaments.update_one(
        {"_id": ObjectId(tournament_id)},
        {
            "$set": {
                "status": "IN_PROGRESS",
                "rounds": [first_round],
            }
        }
    )

    return await db.tournaments.find_one({"_id": ObjectId(tournament_id)})


async def advance_round(tournament_id: str) -> dict | None:
    db = get_db()

    tournament = await db.tournaments.find_one({"_id": ObjectId(tournament_id)})
    if not tournament:
        return None

    rounds = tournament.get("rounds", [])
    if not rounds:
        return None

    # Check if last round is complete
    last_round = rounds[-1]
    if last_round["status"] != "COMPLETED":
        return None

    # Simple Swiss pairing for next round
    players = sorted(tournament["players"], key=lambda p: (-p["score"], -p["rating"]))

    pairings = []
    for i in range(0, len(players), 2):
        if i + 1 < len(players):
            pairings.append({
                "white": {"id": players[i]["id"], "name": players[i]["name"]},
                "black": {"id": players[i + 1]["id"], "name": players[i + 1]["name"]},
                "result": None,
                "game_id": None,
            })

    next_round = {
        "round_number": len(rounds) + 1,
        "pairings": pairings,
        "status": "PENDING",
    }

    await db.tournaments.update_one(
        {"_id": ObjectId(tournament_id)},
        {"$push": {"rounds": next_round}}
    )

    return await db.tournaments.find_one({"_id": ObjectId(tournament_id)})
