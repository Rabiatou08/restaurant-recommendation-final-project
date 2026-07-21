import urllib.request, json, collections

url = 'http://localhost:3000/api/restaurants'
with urllib.request.urlopen(url) as r:
    data = json.loads(r.read())

print("Total restaurants:", len(data))
r0 = data[0]
print("Premier:", r0["name"], "-", r0.get("commune"), "- note", r0["stars"])
r_last = data[-1]
print("Dernier:", r_last["name"], "-", r_last.get("commune"))

communes = collections.Counter(r["commune"] for r in data)
types = collections.Counter(r.get("type_restaurant", "?") for r in data)
print()
print("Communes:", dict(sorted(communes.items())))
print()
print("Types:", dict(sorted(types.items())))
print()
print("Avec wifi:", sum(1 for r in data if r.get("wifi")))
print("Avec terrasse:", sum(1 for r in data if r.get("terrasse")))
print("Avec livraison:", sum(1 for r in data if r.get("livraison")))
print("Note moy:", round(sum(r["stars"] for r in data)/len(data), 2))
