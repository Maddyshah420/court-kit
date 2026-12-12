import csv
import io
import os
import uuid
from collections import Counter
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from database import (
    get_product_by_id,
    get_products,
    kits_col,
    orders_col,
    products_col,
    subscribers_col,
)

app = FastAPI(title="COURT/KIT Sportswear Studio API")

os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

FABRIC_PRICES = {
    "standard_mesh": 699,
    "pro_dryfit": 899,
    "sublimated_elite": 1149,
}

PROMO_CODES = {
    "SQUAD10": 0.10,
    "CAMPUS15": 0.15,
}


class RosterPlayer(BaseModel):
    player_name: str = Field(min_length=1, max_length=24)
    jersey_number: int = Field(ge=0, le=99)
    size: str = Field(pattern="^(XS|S|M|L|XL|XXL)$")
    role: str = "Player"


class CustomKitRequest(BaseModel):
    team_name: str = Field(min_length=2, max_length=40)
    sport: str = Field(pattern="^(volleyball|football|basketball|cricket)$")
    pattern: str = Field(pattern="^(solid|chevron|stripes|split|diagonal)$")
    sleeve_type: str = Field(pattern="^(half|sleeveless|full)$")
    collar_type: str = Field(pattern="^(v-neck|round|polo)$")
    primary_color: str = Field(pattern="^#[0-9A-Fa-f]{6}$")
    secondary_color: str = Field(pattern="^#[0-9A-Fa-f]{6}$")
    text_color: str = Field(pattern="^#[0-9A-Fa-f]{6}$")
    fabric_grade: str = Field(pattern="^(standard_mesh|pro_dryfit|sublimated_elite)$")
    roster: List[RosterPlayer] = Field(min_length=1, max_length=30)


class OrderItem(BaseModel):
    product_id: str
    variant: str = "Standard"
    quantity: int = Field(gt=0, le=30)
    custom_kit_id: Optional[str] = None


class OrderRequest(BaseModel):
    customer_name: str = Field(min_length=2)
    email: str = Field(min_length=5)
    phone: str = Field(min_length=8)
    address: str = Field(min_length=5)
    city: str = Field(min_length=2)
    promo_code: Optional[str] = None
    items: List[OrderItem] = Field(min_length=1)


class SubscribeRequest(BaseModel):
    email: str = Field(min_length=5)


def compute_bulk_discount_rate(count: int) -> float:
    if count >= 12:
        return 0.15
    if count >= 6:
        return 0.10
    return 0.0


@app.get("/")
def serve_home():
    index_path = os.path.join("static", "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"status": "COURT/KIT API running", "next_step": "Build static/index.html"}


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "products_in_db": products_col.count_documents({}),
        "saved_kits": kits_col.count_documents({}),
    }


@app.get("/api/products")
def list_products(
    category: Optional[str] = None,
    sport: Optional[str] = None,
    search: Optional[str] = None,
    max_price: Optional[int] = None,
    sort: str = "featured",
):
    return {"products": get_products(category, sport, search, max_price, sort)}


@app.get("/api/products/{product_id}")
def fetch_product(product_id: str):
    product = get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.post("/api/kits")
def save_custom_kit(kit: CustomKitRequest):
    # Prevent duplicate jersey numbers within the same team roster
    numbers = [p.jersey_number for p in kit.roster]
    duplicates = [num for num, freq in Counter(numbers).items() if freq > 1]
    if duplicates:
        raise HTTPException(
            status_code=400,
            detail=f"Duplicate jersey number(s) found in roster: {duplicates}",
        )

    unit_base = FABRIC_PRICES[kit.fabric_grade]
    if kit.sleeve_type == "full":
        unit_base += 100

    player_count = len(kit.roster)
    bulk_rate = compute_bulk_discount_rate(player_count)
    effective_unit = int(round(unit_base * (1 - bulk_rate)))
    total_price = effective_unit * player_count
    size_summary = dict(Counter(p.size for p in kit.roster))

    kit_id = "KIT-" + uuid.uuid4().hex[:6].upper()
    doc = kit.model_dump()
    doc.update(
        {
            "kit_id": kit_id,
            "player_count": player_count,
            "base_unit_price": unit_base,
            "bulk_discount_pct": int(bulk_rate * 100),
            "effective_unit_price": effective_unit,
            "total_price": total_price,
            "size_summary": size_summary,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )

    kits_col.insert_one(doc)
    doc.pop("_id", None)
    return {"message": "Team kit saved", "kit": doc}


@app.get("/api/kits/{kit_id}")
def get_custom_kit(kit_id: str):
    kit = kits_col.find_one({"kit_id": kit_id.upper()}, {"_id": 0})
    if not kit:
        raise HTTPException(status_code=404, detail="Saved kit not found")
    return kit


@app.get("/api/kits/{kit_id}/export.csv")
def export_kit_roster_csv(kit_id: str):
    kit = kits_col.find_one({"kit_id": kit_id.upper()}, {"_id": 0})
    if not kit:
        raise HTTPException(status_code=404, detail="Saved kit not found")

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["KIT ID", kit["kit_id"], "TEAM", kit["team_name"], "SPORT", kit["sport"]])
    writer.writerow(
        [
            "PATTERN",
            kit["pattern"],
            "FABRIC",
            kit["fabric_grade"],
            "COLORS",
            f"{kit['primary_color']} / {kit['secondary_color']} / Text {kit['text_color']}",
        ]
    )
    writer.writerow([])
    writer.writerow(["#", "Player Name", "Jersey Number", "Size", "Role", "Sleeve", "Collar"])

    for idx, player in enumerate(kit["roster"], start=1):
        writer.writerow(
            [
                idx,
                player["player_name"],
                player["jersey_number"],
                player["size"],
                player.get("role", "Player"),
                kit["sleeve_type"],
                kit["collar_type"],
            ]
        )

    buffer.seek(0)
    filename = f"{kit['kit_id']}_print_roster.csv"
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/orders")
def create_order(order: OrderRequest):
    verified_items = []
    subtotal = 0

    for item in order.items:
        if item.custom_kit_id:
            kit = kits_col.find_one({"kit_id": item.custom_kit_id.upper()}, {"_id": 0})
            if not kit:
                raise HTTPException(status_code=404, detail=f"Kit {item.custom_kit_id} not found")
            line_total = kit["total_price"]
            verified_items.append(
                {
                    "product_id": kit["kit_id"],
                    "name": f"Custom {kit['team_name']} Squad Kit ({kit['player_count']} jerseys)",
                    "variant": f"{kit['sport'].title()} • {kit['fabric_grade']}",
                    "quantity": kit["player_count"],
                    "unit_price": kit["effective_unit_price"],
                    "line_total": line_total,
                    "custom_kit_id": kit["kit_id"],
                }
            )
            subtotal += line_total
        else:
            product = get_product_by_id(item.product_id)
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

            result = products_col.update_one(
                {"id": item.product_id, "stock": {"$gte": item.quantity}},
                {"$inc": {"stock": -item.quantity}},
            )
            if result.modified_count == 0:
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {product['name']}",
                )
            unit_price = product["price"]
            line_total = unit_price * item.quantity
            subtotal += line_total
            verified_items.append(
                {
                    "product_id": item.product_id,
                    "name": product["name"],
                    "variant": item.variant,
                    "quantity": item.quantity,
                    "unit_price": unit_price,
                    "line_total": line_total,
                }
            )

    code = (order.promo_code or "").strip().upper()
    discount_rate = PROMO_CODES.get(code, 0.0)
    discount_amount = int(round(subtotal * discount_rate))
    shipping = 0 if subtotal >= 2500 else 149
    total = subtotal - discount_amount + shipping

    order_id = "CK-" + uuid.uuid4().hex[:6].upper()
    order_doc = {
        "order_id": order_id,
        "customer_name": order.customer_name,
        "email": order.email,
        "phone": order.phone,
        "address": order.address,
        "city": order.city,
        "items": verified_items,
        "promo_code": code if discount_rate > 0 else None,
        "subtotal": subtotal,
        "discount": discount_amount,
        "shipping": shipping,
        "total": total,
        "status": "confirmed",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    orders_col.insert_one(order_doc)
    order_doc.pop("_id", None)
    return {"message": "Order confirmed", "order": order_doc}


@app.get("/api/orders/{order_id}")
def get_order(order_id: str):
    order = orders_col.find_one({"order_id": order_id.upper()}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@app.post("/api/subscribe")
def subscribe(payload: SubscribeRequest):
    email = payload.email.strip().lower()
    subscribers_col.update_one(
        {"email": email},
        {"$setOnInsert": {"email": email, "joined_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
    )
    return {"message": "Added to tournament drop alerts"}