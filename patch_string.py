import sys

def patch_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    target = '🔮 "{translatedSynthesis || aiSummary.synthèse_magique}"'
    replacement = '🔮 "{translatedSynthesis || (aiSummary.synthèse_magique ? String(aiSummary.synthèse_magique) : \'Une belle découverte recommandée par O\\\'gust.\')}"'
    
    if target in content:
        content = content.replace(target, replacement)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"{filepath} patched successfully")
    else:
        # Check if already replaced partially
        target2 = '🔮 "{translatedSynthesis || (aiSummary?.synthèse_magique || "")}"'
        if target2 in content:
             content = content.replace(target2, replacement)
             with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
             print(f"{filepath} patched fallback successfully")
        else:
             print("Target not found.")

patch_file("src/App.tsx")
