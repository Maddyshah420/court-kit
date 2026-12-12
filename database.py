import os
import re
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise RuntimeError("MONGO_URI is missing. Add it to your .env file.")

client = MongoClient(MONGO_URI)
db = client["courtkit_db"]

products_col = db["products"]
kits_col = db["custom_kits"]
orders_col = db["orders"]
subscribers_col = db["subscribers"]


def get_products(
    category: str | None = None,
    sport: str | None = None,
    search: str | None = None,
    max_price: int | None = None,
    sort: str = "featured",
):
    query = {}

    if category and category != "all":
        query["category"] = category

    if sport and sport != "all":
        query["sport"] = sport

    if max_price is not None:
        query["price"] = {"$lte": max_price}

    if search:
        safe_pattern = re.escape(search.strip())
        query["$or"] = [
            {"name": {"$regex": safe_pattern, "$options": "i"}},
            {"tagline": {"$regex": safe_pattern, "$options": "i"}},
            {"sport": {"$regex": safe_pattern, "$options": "i"}},
        ]

    sort_map = {
        "featured": [("featured", -1), ("price", -1)],
        "price_asc": [("price", 1)],
        "price_desc": [("price", -1)],
        "name": [("name", 1)],
    }
    sort_rule = sort_map.get(sort, sort_map["featured"])

    return list(products_col.find(query, {"_id": 0}).sort(sort_rule))


def get_product_by_id(product_id: str):
    return products_col.find_one({"id": product_id}, {"_id": 0})