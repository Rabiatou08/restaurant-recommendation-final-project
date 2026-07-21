import sys

def patch_file(filepath, target, replacement):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if target in content:
        content = content.replace(target, replacement)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"{filepath} patched successfully")
    else:
        print(f"Target not found in {filepath}")

app_target = """const [selectedOccasion, setSelectedOccasion] = useState<string>("Aucune");
const [searchMetrics, setSearchMetrics] = useState<{ latencyMs: number; aiTriggered: boolean; ndcgScore: number } | null>(null);"""

app_replacement = """const [selectedOccasion, setSelectedOccasion] = useState<string>("Aucune");
const [searchPlat, setSearchPlat] = useState<string>("");
const [searchOuvertMaintenant, setSearchOuvertMaintenant] = useState<boolean>(false);
const [searchMetrics, setSearchMetrics] = useState<{ latencyMs: number; aiTriggered: boolean; ndcgScore: number } | null>(null);"""

patch_file("src/App.tsx", app_target, app_replacement)

server_target = """let plat: string | null = null;
  let ouvertMaintenant: boolean = false;"""

server_replacement = """let commune: string | null = null;
  let plat: string | null = null;
  let ouvertMaintenant: boolean = false;"""

patch_file("server.ts", server_target, server_replacement)
