import sys

with open(r"c:\Users\ouedr\Desktop\o'gust\server.ts", 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Prevent default profile preferences from dominating chat searches
old_cat = """  const targetCategories = searchCats.length > 0 ? searchCats : profileCats;

  if (targetCategories.length > 0) {"""

new_cat = """  let targetCategories = searchCats.length > 0 ? searchCats : [];
  // Only use profile preferences if no specific query or occasion was requested in the chat
  if (targetCategories.length === 0 && (!filterOverrides?.query && !filterOverrides?.occasion && !filterOverrides?.commune)) {
      targetCategories = profileCats;
  }

  if (targetCategories.length > 0) {"""
content = content.replace(old_cat, new_cat)

# 2. Make text semantic matching even stronger and more robust
old_text = """    // Check for keywords match
    const keywords = textQuery.split(/\s+/).filter((k: string) => k.length > 3 && !['chercher', 'trouver', 'veux', 'manger', 'avec'].includes(k));
    let matchCount = 0;
    keywords.forEach((kw: string) => {
      if (allText.includes(kw)) matchCount++;
    });
    
    if (matchCount > 0) {
      categoryScore += matchCount * 15; // Énorme boost pour les correspondances textuelles (ex: "garba", "thon")
    }"""

new_text = """    // Check for keywords match
    const stopWords = ['chercher', 'trouver', 'veux', 'manger', 'avec', 'pour', 'dans', 'près'];
    const keywords = textQuery.split(/[\s,.'-]+/).filter((k: string) => k.length >= 3 && !stopWords.includes(k));
    let matchCount = 0;
    keywords.forEach((kw: string) => {
      if (allText.includes(kw)) matchCount++;
    });
    
    if (matchCount > 0) {
      categoryScore += matchCount * 40; // Mega boost pour être SUR que ça passe devant
    }"""
content = content.replace(old_text, new_text)

# 3. Commune matching robustness
old_commune = """  const filterCommune = filterOverrides?.commune || "";
  if (filterCommune && filterCommune !== "Toutes") {
    const communeMatch = (r_any.commune || "").toLowerCase().includes(filterCommune.toLowerCase()) ||
                         (r_any.quartier || "").toLowerCase().includes(filterCommune.toLowerCase());
    if (communeMatch) {
      finalScore += 30; // Boost massif
    } else {
      finalScore -= 30; // Pénalité forte
    }
  }"""

new_commune = """  const filterCommune = filterOverrides?.commune || "";
  if (filterCommune && filterCommune !== "Toutes" && filterCommune.length > 2) {
    const safeCommune = filterCommune.toLowerCase().trim();
    const restCommune = (r_any.commune || "").toLowerCase();
    const restQuartier = (r_any.quartier || "").toLowerCase();
    const restAddress = (r_any.address || "").toLowerCase();
    const communeMatch = restCommune.includes(safeCommune) || restQuartier.includes(safeCommune) || restAddress.includes(safeCommune);
    
    if (communeMatch) {
      finalScore += 60; // Hyper boost si la ville/commune correspond
    } else {
      finalScore -= 60; // Grosse pénalité sinon pour cacher Oishi Sushi
    }
  }"""
content = content.replace(old_commune, new_commune)


# 4. Save
with open(r"c:\Users\ouedr\Desktop\o'gust\server.ts", 'w', encoding='utf-8') as f:
    f.write(content)

print("Scoring logic patched!")
