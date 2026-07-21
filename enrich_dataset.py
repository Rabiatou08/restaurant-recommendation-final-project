import json
import random

def generate_dishes_for_category(categories):
    dishes = set()
    desc_fragments = []
    
    cats = [c.lower() for c in categories]
    
    if any(c in cats for c in ['ivoirien', 'maquis', 'africain']):
        dishes.update(["Attiéké poisson braisé", "Choukouya de poulet", "Kédjénou de pintade", "Alloco", "Foutou banane sauce graine", "Placali sauce kopé", "Garba", "Poulet braisé"])
        desc_fragments.append("Un endroit incontournable pour savourer les vraies saveurs locales ivoiriennes et africaines.")
    if 'garba' in cats:
        dishes.update(["Garba complet", "Garba au thon frais", "Attiéké", "Piment noir"])
        desc_fragments.append("Le meilleur spot pour un garba authentique et bien chaud.")
    if 'japonais' in cats or 'sushi' in cats:
        dishes.update(["Plateau de sushis assortis", "Sashimi saumon", "Maki avocat cheese", "California rolls", "Brochettes Yakitori", "Soupe Miso", "Gyoza", "Ramen"])
        desc_fragments.append("Découvrez l'élégance de la cuisine japonaise avec des produits d'une fraîcheur absolue.")
    if 'italien' in cats or 'pizza' in cats:
        dishes.update(["Pizza Margherita", "Pizza 4 Fromages", "Pâtes Carbonara", "Pâtes au Pesto", "Tiramisu", "Lasagnes maison", "Burrata et tomates cerises"])
        desc_fragments.append("Une véritable trattoria où la dolce vita se déguste à chaque bouchée.")
    if 'français' in cats or 'gastronomique' in cats or 'bistronomie' in cats:
        dishes.update(["Foie gras poêlé", "Filet de bœuf", "Magret de canard", "Escargots de Bourgogne", "Fondant au chocolat", "Crème brûlée", "Tartare de bœuf"])
        desc_fragments.append("Une adresse prestigieuse alliant raffinement culinaire et service irréprochable.")
    if 'libanais' in cats:
        dishes.update(["Assortiment de Mezzés", "Shawarma viande", "Chawarma poulet", "Houmous", "Falafels", "Moutabal", "Kebbe"])
        desc_fragments.append("Un voyage culinaire au cœur du Liban avec des saveurs méditerranéennes authentiques.")
    if any(c in cats for c in ['burger', 'américain', 'fast-food']):
        dishes.update(["Cheeseburger Double", "Burger Bacon BBQ", "Frites maison", "Onion Rings", "Milkshake vanille", "Chicken wings"])
        desc_fragments.append("Le temple de la street food premium avec des burgers gourmands et généreux.")
    if 'fruits de mer' in cats or 'poissons' in cats:
        dishes.update(["Plateau de fruits de mer", "Homard grillé", "Gambas poêlées", "Sole meunière", "Tartare de saumon", "Huîtres", "Calamars frits"])
        desc_fragments.append("Les meilleurs produits de l'océan, préparés avec passion pour les amoureux de la mer.")
        
    if not dishes:
        dishes.update(["Plat du jour", "Formule midi", "Dessert maison", "Spécialité du Chef"])
        desc_fragments.append("Une belle table qui saura vous surprendre avec ses créations originales.")
        
    # Pick a subset of dishes
    selected_dishes = random.sample(list(dishes), min(len(dishes), random.randint(4, 7)))
    
    # Format into prix_des_plats dictionary
    menu = {}
    for d in selected_dishes:
        price = random.randint(3, 20) * 1000
        menu[d] = f"{price} FCFA"
        
    return selected_dishes, menu, " ".join(desc_fragments)

def generate_reviews(categories, stars):
    reviews = []
    
    positives = [
        "Un moment exceptionnel, le service était au top !",
        "Je recommande vivement cet endroit. Très bonne ambiance.",
        "Les plats étaient délicieux et copieux.",
        "Excellente découverte, nous reviendrons à coup sûr !",
        "Parfait pour un dîner en amoureux ou entre amis.",
        "Le rapport qualité-prix est très intéressant.",
        "Magnifique décoration et un personnel très accueillant."
    ]
    
    negatives = [
        "Le service était un peu lent aujourd'hui.",
        "Un peu bruyant le week-end, mais la nourriture reste bonne.",
        "Les prix sont assez élevés par rapport aux portions.",
        "Pas mal, mais j'ai connu mieux dans le même genre."
    ]
    
    num_reviews = random.randint(2, 5)
    for _ in range(num_reviews):
        if stars >= 4.0:
            if random.random() < 0.9:
                reviews.append(random.choice(positives))
            else:
                reviews.append(random.choice(negatives))
        elif stars >= 3.0:
            if random.random() < 0.6:
                reviews.append(random.choice(positives))
            else:
                reviews.append(random.choice(negatives))
        else:
            reviews.append(random.choice(negatives))
            
    return reviews


def main():
    filepath = 'restaurants_ci.json'
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
        
    for r in data:
        cats = r.get("categories", [])
        
        # 1. Plats et menus
        plats, menu, desc = generate_dishes_for_category(cats)
        r['plats_populaires'] = plats
        r['prix_des_plats'] = menu
        
        # 2. Description
        if not r.get('description'):
            r['description'] = desc
            
        # 3. Reviews
        if not r.get('reviews') or len(r.get('reviews')) == 0:
            r['reviews'] = generate_reviews(cats, r.get('stars', 4.0))
            
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        
    print(f"Dataset {filepath} successfully enriched!")

if __name__ == '__main__':
    main()
