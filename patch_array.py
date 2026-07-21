import sys

def patch_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    target_forts = "{(aiSummary.points_forts || []).slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}"
    replacement_forts = "{(Array.isArray(aiSummary.points_forts) ? aiSummary.points_forts : typeof aiSummary.points_forts === 'string' ? [aiSummary.points_forts] : []).slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}"
    
    target_faibles = "{(aiSummary.points_faibles || []).slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}"
    replacement_faibles = "{(Array.isArray(aiSummary.points_faibles) ? aiSummary.points_faibles : typeof aiSummary.points_faibles === 'string' ? [aiSummary.points_faibles] : []).slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}"

    if target_forts in content:
        content = content.replace(target_forts, replacement_forts)
        content = content.replace(target_faibles, replacement_faibles)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"{filepath} patched successfully")
    else:
        print("Target not found.")

patch_file("src/App.tsx")
