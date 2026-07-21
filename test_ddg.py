from duckduckgo_search import DDGS

try:
    results = DDGS().images('Restaurant Saakan Abidjan', max_results=3)
    for r in results:
        print(r.get('image'))
except Exception as e:
    print("Erreur:", e)
