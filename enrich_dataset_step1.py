import json
import random

def enrich_dataset():
    print("Loading restaurants_ci.json...")
    with open('restaurants_ci.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    for r in data:
        # Determine based on categories or random probability
        cat_str = " ".join(r.get('categories', [])).lower()
        
        # Vegan / Vegetarien logic
        if 'fast-food' in cat_str or 'burger' in cat_str or 'pizza' in cat_str or 'garba' in cat_str:
            r['is_vegetarien'] = random.random() < 0.2
            r['is_vegan'] = False
        elif 'salade' in cat_str or 'japonais' in cat_str:
            r['is_vegetarien'] = random.random() < 0.6
            r['is_vegan'] = random.random() < 0.3
        else:
            r['is_vegetarien'] = random.random() < 0.3
            r['is_vegan'] = random.random() < 0.1

        # Halal logic (Libanese/African often halal)
        if 'libanais' in cat_str or 'africain' in cat_str or 'ivoirien' in cat_str:
            r['is_halal'] = random.random() < 0.7
        else:
            r['is_halal'] = random.random() < 0.3
            
        # Payments
        # Lounge, Hotel, Expensive places are highly likely to accept card
        if 'lounge' in cat_str or r.get('price_level', '') in ['$$$', '$$$$']:
            r['accept_card'] = True
            r['accept_mobile_money'] = random.random() < 0.8
        # Garba, Maquis mostly accept mobile money only
        elif 'garba' in cat_str or 'maquis' in cat_str:
            r['accept_card'] = False
            r['accept_mobile_money'] = True
        else:
            r['accept_card'] = random.random() < 0.5
            r['accept_mobile_money'] = random.random() < 0.9

    with open('restaurants_ci.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"Successfully added halal, vegetarien, vegan, card, and mobile money fields to {len(data)} restaurants.")

if __name__ == '__main__':
    enrich_dataset()
