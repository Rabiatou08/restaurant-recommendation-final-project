import urllib.request
import urllib.parse
import json

def fetch_osm_restaurants():
    print("Recherche de vrais restaurants sur OpenStreetMap (Abidjan)...")
    overpass_url = "https://overpass-api.de/api/interpreter"
    query = """
    [out:json];
    area["name"="Abidjan"]->.searchArea;
    node["amenity"="restaurant"](area.searchArea);
    out 300;
    """
    data = urllib.parse.urlencode({'data': query}).encode('utf-8')
    req = urllib.request.Request(
        overpass_url, 
        data=data,
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Content-Type': 'application/x-www-form-urlencoded'}
    )
    resp = urllib.request.urlopen(req)
    data = json.loads(resp.read().decode('utf-8'))
    
    restaurants = []
    for node in data.get("elements", []):
        tags = node.get("tags", {})
        if "name" not in tags:
            continue
            
        r = {
            "id": f"osm_{node['id']}",
            "name": tags["name"],
            "latitude": node.get("lat"),
            "longitude": node.get("lon"),
            "city": "Abidjan",
            "commune": tags.get("addr:city", "Abidjan"),
            "address": tags.get("addr:street", "Abidjan"),
            "categories": [tags.get("cuisine", "Local").capitalize()],
            "telephone": tags.get("phone", tags.get("contact:phone", None)),
            "site_web": tags.get("website", tags.get("contact:website", None)),
            "horaires": tags.get("opening_hours", None),
            
            # Champs demandés
            "image_principale": None,
            "galerie_images": [],
            "logo": None,
            "menu_url": None,
            "menu_pdf": None,
            "menu_images": [],
            "plats_populaires": [],
            "prix_des_plats": [],
            "ambiance": None,
            "terrasse": True if tags.get("outdoor_seating") == "yes" else (False if tags.get("outdoor_seating") == "no" else None),
            "climatisation": True if tags.get("air_conditioning") == "yes" else None,
            "parking": True if "parking" in tags else None,
            "wifi": True if tags.get("internet_access") in ["wlan", "yes"] else None,
            "livraison": True if tags.get("delivery") == "yes" else None,
            "reservation": None,
            "whatsapp": tags.get("contact:whatsapp", None),
            "facebook": tags.get("contact:facebook", None),
            "instagram": tags.get("contact:instagram", None),
            "tiktok": None,
            
            "stars": 4.0, 
            "review_count": 0,
            "price_level": "$$" if "fine_dining" not in tags.get("cuisine", "") else "$$$",
            "avg_price": 10000,
            "source": "osm_reel"
        }
        restaurants.append(r)
        if len(restaurants) >= 300:
            break
            
    print(f"{len(restaurants)} restaurants réels trouvés.")
    return restaurants

restaurants = fetch_osm_restaurants()

with open('restaurants_ci_reels.json', 'w', encoding='utf-8') as f:
    json.dump(restaurants, f, ensure_ascii=False, indent=2)

print("Dataset de restaurants réels généré avec succès dans 'restaurants_ci_reels.json'.")
