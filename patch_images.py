import sys

with open(r"c:\Users\ouedr\Desktop\o'gust\add_images.py", 'r', encoding='utf-8') as f:
    content = f.read()

old_logic = """    if "pizza" in cuisine or "italien" in cuisine:
        cat_name = "pizza"
    elif "burger" in cuisine or "américain" in cuisine or "fast-food" in cuisine:
        cat_name = "burger"
    elif "café" in cuisine or "boulangerie" in cuisine or "glacier" in cuisine:
        cat_name = "dessert"
    elif "africain" in cuisine or "ivoirien" in cuisine or "maquis" in cuisine or "sénégalais" in cuisine:
        cat_name = "biryani" # Closest looking to some african dishes (rice based)"""

new_logic = """    if "garba" in cuisine:
        return "/garba.png"
    elif "pizza" in cuisine or "italien" in cuisine:
        cat_name = "pizza"
    elif "burger" in cuisine or "américain" in cuisine or "fast-food" in cuisine:
        cat_name = "burger"
    elif "café" in cuisine or "boulangerie" in cuisine or "glacier" in cuisine:
        cat_name = "dessert"
    elif "africain" in cuisine or "ivoirien" in cuisine or "maquis" in cuisine or "sénégalais" in cuisine:
        cat_name = "biryani" # Closest looking to some african dishes (rice based)"""

content = content.replace(old_logic, new_logic)

# Also check if 'garba' is in the restaurant name
loop_old = """for r in data:
    cuisine_tags = " ".join(r.get("categories", []))
    img = get_unique_image(cuisine_tags)"""

loop_new = """for r in data:
    cuisine_tags = " ".join(r.get("categories", [])) + " " + r.get("name", "")
    img = get_unique_image(cuisine_tags)"""
    
content = content.replace(loop_old, loop_new)

with open(r"c:\Users\ouedr\Desktop\o'gust\add_images.py", 'w', encoding='utf-8') as f:
    f.write(content)

print("Patch applied to add_images.py!")
