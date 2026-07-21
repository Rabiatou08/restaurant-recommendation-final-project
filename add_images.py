import json

with open('restaurants_ci.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

categories = [
    ("pizza", 95),
    ("burger", 87),
    ("pasta", 34),
    ("dessert", 36),
    ("biryani", 81),
    ("butter-chicken", 22)
]

counters = {c[0]: 1 for c in categories}

def get_unique_image(cuisine):
    cat_name = "burger" # default
    cuisine = cuisine.lower()
    if "garba" in cuisine:
        return "/garba.png"
    elif "poisson" in cuisine or "fruit de mer" in cuisine:
        return "/poisson.png"
    elif "japonais" in cuisine or "sushi" in cuisine:
        return "/sushi.png"
    elif "pizza" in cuisine or "italien" in cuisine:
        cat_name = "pizza"
    elif "burger" in cuisine or "américain" in cuisine or "fast-food" in cuisine:
        cat_name = "burger"
    elif "café" in cuisine or "boulangerie" in cuisine or "glacier" in cuisine:
        cat_name = "dessert"
    elif "africain" in cuisine or "ivoirien" in cuisine or "maquis" in cuisine or "sénégalais" in cuisine:
        cat_name = "biryani" # Closest looking to some african dishes (rice based)
    elif "indien" in cuisine or "marocain" in cuisine:
        cat_name = "butter-chicken"
    elif "français" in cuisine or "lounge" in cuisine or "international" in cuisine:
        cat_name = "pasta"
        
    # Get current index and increment
    idx = counters[cat_name]
    
    # Verify we don't exceed max images for this category
    max_idx = next(c[1] for c in categories if c[0] == cat_name)
    if idx > max_idx:
        # Fallback to another category that has space
        for c, m in categories:
            if counters[c] <= m:
                cat_name = c
                idx = counters[c]
                break
                
    counters[cat_name] += 1
    
    return f"https://foodish-api.com/images/{cat_name}/{cat_name}{idx}.jpg"

for r in data:
    cuisine_tags = " ".join(r.get("categories", [])) + " " + r.get("name", "")
    img = get_unique_image(cuisine_tags)
    r["image_principale"] = img
    r["image_url"] = img

with open('restaurants_ci.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Images uniques assignées depuis Foodish-API !")
