from database import products_col

INITIAL_PRODUCTS = [
    {
        "id": "ck-vb-match-jersey",
        "name": "Apex Pro Volleyball Jersey",
        "category": "jerseys",
        "sport": "volleyball",
        "price": 899,
        "stock": 45,
        "featured": True,
        "badge": "MATCH GRADE",
        "tagline": "Featherweight 150 GSM micro-mesh engineered for full overhead reach.",
        "variants": ["Court Navy / Volt", "Obsidian / Crimson", "Chalk / Royal"],
        "visual_theme": "jersey-vb",
        "specs": {
            "Fabric": "150 GSM Honeycomb Dry-Fit",
            "Cut": "Athletic Tapered + Gusseted Underarm",
            "Print": "Fade-Proof Full Sublimation",
            "Sizes": "XS, S, M, L, XL, XXL",
        },
    },
    {
        "id": "ck-vb-libero-kit",
        "name": "Libero High-Contrast Jersey",
        "category": "jerseys",
        "sport": "volleyball",
        "price": 949,
        "stock": 24,
        "featured": True,
        "badge": "TOURNAMENT",
        "tagline": "Regulation high-visibility contrast jersey built for defensive specialists.",
        "variants": ["Signal Orange", "Electric Lime", "Arctic White"],
        "visual_theme": "jersey-libero",
        "specs": {
            "Fabric": "160 GSM Interlock Moisture-Wick",
            "Collar": "Reinforced V-Neck Rib",
            "Compliance": "High-Contrast Tournament Standard",
            "Sizes": "XS, S, M, L, XL, XXL",
        },
    },
    {
        "id": "ck-fb-strike-kit",
        "name": "Strike 90 Match Jersey",
        "category": "jerseys",
        "sport": "football",
        "price": 849,
        "stock": 50,
        "featured": True,
        "badge": "POPULAR",
        "tagline": "Laser-perforated side ventilation panels for 90-minute pitch endurance.",
        "variants": ["Pitch Black / Gold", "Crimson / White", "Emerald / Slate"],
        "visual_theme": "jersey-fb",
        "specs": {
            "Fabric": "155 GSM Jacquard Polyester",
            "Ventilation": "Mesh Side Gussets",
            "Weight": "165 g (Size L)",
            "Sizes": "S, M, L, XL, XXL",
        },
    },
    {
        "id": "ck-bb-court-tank",
        "name": "Baseline Sleeveless Tank",
        "category": "jerseys",
        "sport": "basketball",
        "price": 799,
        "stock": 38,
        "featured": True,
        "badge": "NEW",
        "tagline": "Wide-armhole court singlet with breathable pinhole mesh drape.",
        "variants": ["Asphalt / Orange", "Cobalt / White"],
        "visual_theme": "jersey-bb",
        "specs": {
            "Fabric": "170 GSM Pinhole Mesh",
            "Fit": "Relaxed Pro-Court Cut",
            "Hem": "Split Side Vents",
            "Sizes": "S, M, L, XL, XXL",
        },
    },
    {
        "id": "ck-court-shorts",
        "name": "AeroMesh Game Shorts",
        "category": "bottoms",
        "sport": "volleyball",
        "price": 599,
        "stock": 60,
        "featured": False,
        "badge": "",
        "tagline": "4-way stretch court shorts with internal drawcord and anti-chafe seams.",
        "variants": ["Matte Black", "Deep Navy", "Charcoal"],
        "visual_theme": "shorts",
        "specs": {
            "Inseam": "7 Inch Athletic Cut",
            "Fabric": "92% Poly / 8% Spandex",
            "Pockets": "Optional Zip Utility Pocket",
            "Sizes": "S, M, L, XL, XXL",
        },
    },
    {
        "id": "ck-knee-pads",
        "name": "ImpactPro Court Knee Pads",
        "category": "gear",
        "sport": "volleyball",
        "price": 699,
        "stock": 34,
        "featured": False,
        "badge": "ESSENTIAL",
        "tagline": "Contoured EVA high-density foam built for hard indoor and outdoor dives.",
        "variants": ["Stealth Black", "Chalk White"],
        "visual_theme": "kneepads",
        "specs": {
            "Padding": "18mm Contoured EVA Foam",
            "Sleeve": "Breathable Compression Knit",
            "Pack": "1 Pair (Left + Right)",
            "Sizes": "M, L, XL",
        },
    },
]


def seed():
    for item in INITIAL_PRODUCTS:
        products_col.replace_one({"id": item["id"]}, item, upsert=True)
    print(f"Seeded {len(INITIAL_PRODUCTS)} items into courtkit_db.products")


if __name__ == "__main__":
    seed()