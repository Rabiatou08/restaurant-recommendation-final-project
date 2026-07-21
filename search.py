with open(r"c:\Users\ouedr\Desktop\o'gust\src\App.tsx", 'r', encoding='utf-8') as f:
    with open(r"c:\Users\ouedr\Desktop\o'gust\search_out.txt", 'w', encoding='utf-8') as out:
        for i, line in enumerate(f):
            if 'activeTab === "details"' in line or "activeTab === 'details'" in line or 'Détails du' in line:
                out.write(f'{i+1}: {line.strip()}\n')
