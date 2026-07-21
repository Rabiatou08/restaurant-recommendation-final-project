import json
import random
import re

print("Chargement du JSON pour corriger les images...")
with open('restaurants_ci.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Pool of high-quality, verified Unsplash image IDs grouped by category
IMAGE_POOLS = {
    "poisson": [
        "1615141982883-c7ad0e69fd62", "1555396273-367ea4eb4db5", "1599084942204-580c1eb83eb7"
    ],
    "ivoirienne": [
        "1544025162-d76694265947", "1547592180-85f173990554", "1604908176997-125f25cc6f3d"
    ],
    "africaine": [
        "1547592180-85f173990554", "1604908176997-125f25cc6f3d", "1544025162-d76694265947"
    ],
    "gastronomique": [
        "1414235077428-338989a2e8c0", "1559339352-11d035aa65de", "1515669097368-22e68427d2e6"
    ],
    "pizza": [
        "1513104890138-7c749659a591", "1565299624946-b28f40a0ae38", "1604382354936-07c5d9983bd3"
    ],
    "burger": [
        "1568901346375-23c9450c58cd", "1550547660-d9450f859349", "1586190848861-99aa4a171e90"
    ],
    "fast-food": [
        "1568901346375-23c9450c58cd", "1550547660-d9450f859349", "1586190848861-99aa4a171e90"
    ],
    "japonais": [
        "1553621042-f6e147245754", "1579871494447-9811cf80d66c", "1583623025817-d180a2221d05"
    ],
    "sushi": [
        "1553621042-f6e147245754", "1579871494447-9811cf80d66c", "1583623025817-d180a2221d05"
    ],
    "chinois": [
        "1563245372-f21724e3856d", "1585032226651-72462c49ec63", "1552611052-33e04de081de"
    ],
    "lounge": [
        "1514362545857-3bc16c4c7d1b", "1566417713940-fe7c5144a920", "1572116469696-ed1f4fbc5ebf"
    ],
    "rooftop": [
        "1551632436-cbf8dd35adfa", "1572116469696-ed1f4fbc5ebf", "1514362545857-3bc16c4c7d1b"
    ],
    "maquis": [
        "1544025162-d76694265947", "1555396273-367ea4eb4db5", "1604908176997-125f25cc6f3d"
    ],
    "garba": [
        "1547592180-85f173990554", "1544025162-d76694265947", "1604908176997-125f25cc6f3d"
    ],
    "generic": [
        "1517248135467-4c7edcad34c4", "1424847651672-bf20a4b0982b", "1550966871-3ed3cdb5ce0c", 
        "1525648199074-bea68cce8e84", "1537047902294-62a40c20a6ae", "1555396273-367ea4eb4db5",
        "1414235077428-338989a2e8c0", "1513104890138-7c749659a591", "1544025162-d76694265947",
        "1568901346375-23c9450c58cd", "1553621042-f6e147245754", "1514362545857-3bc16c4c7d1b"
    ]
}

def get_image_url_for_restaurant(r):
    cats = " ".join(r.get('categories', [])).lower()
    type_r = r.get('type_restaurant', '').lower()
    amb = r.get('ambiance', '').lower()
    
    # Trouver la premiere categorie qui matche
    matched_pool = IMAGE_POOLS["generic"]
    for key, pool in IMAGE_POOLS.items():
        if key in cats or key in type_r or key in amb:
            matched_pool = pool
            break
            
    # Determinisme : utiliser l'ID du restaurant comme seed pour avoir la meme image a chaque fois
    rid_str = r.get('id', '')
    m = re.search(r'\d+', rid_str)
    seed = int(m.group(0)) if m else random.randint(1, 1000)
    
    random.seed(seed)
    chosen_id = random.choice(matched_pool)
    
    return f"https://images.unsplash.com/photo-{chosen_id}?auto=format&fit=crop&w=600&q=80"

corrections = 0
for r in data:
    new_url = get_image_url_for_restaurant(r)
    if r.get('image_url') != new_url:
        r['image_url'] = new_url
        corrections += 1

with open('restaurants_ci.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Terminé. {corrections} images remplacées par des Unsplash de haute qualité.")
