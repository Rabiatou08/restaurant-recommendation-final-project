import sys

with open(r"c:\Users\ouedr\Desktop\o'gust\server.ts", 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update Gemini prompt
old_prompt = """      - "query" (String pour la recherche générale sémantique, ex: "sushi", "ambiance calme", "terrasse")
      - "cuisine" (String ou null, ex: "Italien", "Japonais", "Africain")
      - "min_price" (Integer ou null en F CFA, ex: 10000)"""
new_prompt = """      - "query" (String pour la recherche générale sémantique, mots-clés, ex: "garba", "thon", "ambiance calme", "terrasse")
      - "cuisine" (String ou null, ex: "Ivoirien", "Italien", "Japonais", "Africain")
      - "commune" (String ou null, la commune ou quartier demandé. Ex: "Treichville", "Cocody", "Zone 4", "Plateau")
      - "min_price" (Integer ou null en F CFA, ex: 10000)"""
content = content.replace(old_prompt, new_prompt)

# 2. Extract commune
old_extract = """      query_val = extracted.query || message;
      cuisine = extracted.cuisine;
      min_price = extracted.min_price;"""
new_extract = """      query_val = extracted.query || message;
      cuisine = extracted.cuisine;
      let commune = extracted.commune;
      (req as any)._extracted_commune = commune;
      min_price = extracted.min_price;"""
content = content.replace(old_extract, new_extract)

# 3. Pass to calculateAffinityScore
old_call = """    const { score, breakdown } = calculateAffinityScore(r, activeProfile, {
      categories: cuisine ? [cuisine] : [],
      min_price,
      max_price,
      occasion
    });"""
new_call = """    const { score, breakdown } = calculateAffinityScore(r, activeProfile, {
      query: query_val,
      commune: (req as any)._extracted_commune || null,
      categories: cuisine ? [cuisine] : [],
      min_price,
      max_price,
      occasion
    });"""
content = content.replace(old_call, new_call)

# 4. Update calculateAffinityScore text match
old_cat = """    if (matched.length > 0 && categoryScore < 15) {
      categoryScore = 15;
    }
  } else {
    categoryScore = 15; // default midpoint
  }"""
new_cat = """    if (matched.length > 0 && categoryScore < 15) {
      categoryScore = 15;
    }
  } else {
    categoryScore = 15; // default midpoint
  }

  // Sémantique textuelle directe (si l'utilisateur a écrit un truc comme "garba de thon")
  const textQuery = (filterOverrides?.query || "").toLowerCase();
  if (textQuery && textQuery.length > 3) {
    const allText = (restaurant.name + " " + restaurant.categories.join(" ") + " " + (restaurant.description || "") + " " + (restaurant as any).type_restaurant).toLowerCase();
    
    // Check for keywords match
    const keywords = textQuery.split(/\s+/).filter(k => k.length > 3 && !['chercher', 'trouver', 'veux', 'manger', 'avec'].includes(k));
    let matchCount = 0;
    keywords.forEach(kw => {
      if (allText.includes(kw)) matchCount++;
    });
    
    if (matchCount > 0) {
      categoryScore += matchCount * 15; // Énorme boost pour les correspondances textuelles (ex: "garba", "thon")
    }
  }"""
content = content.replace(old_cat, new_cat)

# 5. Update commune bonus
old_commune = """  const filterCommune = filterOverrides?.commune || "";
  if (filterCommune && filterCommune !== "Toutes") {
    const communeMatch = (r_any.commune || "").toLowerCase().includes(filterCommune.toLowerCase()) ||
                         (r_any.quartier || "").toLowerCase().includes(filterCommune.toLowerCase());
    if (communeMatch) {
      finalScore += 10;
    } else {
      finalScore -= 5;
    }
  }"""
new_commune = """  const filterCommune = filterOverrides?.commune || "";
  if (filterCommune && filterCommune !== "Toutes") {
    const communeMatch = (r_any.commune || "").toLowerCase().includes(filterCommune.toLowerCase()) ||
                         (r_any.quartier || "").toLowerCase().includes(filterCommune.toLowerCase());
    if (communeMatch) {
      finalScore += 30; // Boost massif
    } else {
      finalScore -= 30; // Pénalité forte
    }
  }"""
content = content.replace(old_commune, new_commune)

with open(r"c:\Users\ouedr\Desktop\o'gust\server.ts", 'w', encoding='utf-8') as f:
    f.write(content)
print('Patched successfully!')
