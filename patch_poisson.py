import sys

# 1. Update add_images.py
with open(r"c:\Users\ouedr\Desktop\o'gust\add_images.py", 'r', encoding='utf-8') as f:
    content = f.read()

old_logic = """    if "garba" in cuisine:
        return "/garba.png"
    elif "pizza" in cuisine or "italien" in cuisine:
        cat_name = "pizza"
    elif "burger" in cuisine or "américain" in cuisine or "fast-food" in cuisine:
        cat_name = "burger"
    elif "café" in cuisine or "boulangerie" in cuisine or "glacier" in cuisine:
        cat_name = "dessert"
    elif "africain" in cuisine or "ivoirien" in cuisine or "maquis" in cuisine or "sénégalais" in cuisine:
        cat_name = "biryani" # Closest looking to some african dishes (rice based)"""

new_logic = """    if "garba" in cuisine:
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
        cat_name = "biryani" # Closest looking to some african dishes (rice based)"""

content = content.replace(old_logic, new_logic)

with open(r"c:\Users\ouedr\Desktop\o'gust\add_images.py", 'w', encoding='utf-8') as f:
    f.write(content)

# 2. Update server.ts
with open(r"c:\Users\ouedr\Desktop\o'gust\server.ts", 'r', encoding='utf-8') as f:
    server_content = f.read()

old_prompt = """      - "cuisine" (String ou null, ex: "Ivoirien", "Italien", "Japonais", "Africain")
      - "commune" (String ou null, la commune ou quartier demandé. Ex: "Treichville", "Cocody", "Zone 4", "Plateau")
      - "min_price" (Integer ou null en F CFA, ex: 10000)"""

new_prompt = """      - "cuisine" (String ou null, ex: "Ivoirien", "Italien", "Japonais", "Africain")
      - "city" (String ou null, la ville demandée. Ex: "Abidjan", "San Pedro", "Yamoussoukro", "Assinie")
      - "commune" (String ou null, la commune ou quartier demandé. Ex: "Treichville", "Cocody", "Zone 4", "Plateau")
      - "min_price" (Integer ou null en F CFA, ex: 10000)"""

server_content = server_content.replace(old_prompt, new_prompt)

old_extract = """      cuisine = extracted.cuisine;
      let commune = extracted.commune;
      (req as any)._extracted_commune = commune;"""

new_extract = """      cuisine = extracted.cuisine;
      let commune = extracted.commune;
      let ext_city = extracted.city;
      (req as any)._extracted_commune = commune;
      if (ext_city) {
         city = ext_city;
      }"""
server_content = server_content.replace(old_extract, new_extract)

with open(r"c:\Users\ouedr\Desktop\o'gust\server.ts", 'w', encoding='utf-8') as f:
    f.write(server_content)

print("Patch applied to add_images.py and server.ts!")
