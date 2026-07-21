import sys

def patch_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    target = '''<div className="space-y-3 text-[11px] leading-relaxed">
<p className="font-medium text-slate-750 italic bg-[#FAF8F5] p-3 rounded-lg border border-slate-200/40">
🔮 "{translatedSynthesis || aiSummary.synthèse_magique}"
</p>

<div className="flex gap-4">
<div className="flex-1">
<span className="font-bold text-emerald-600 block mb-1">✓ Points Forts</span>
<ul className="space-y-0.5 text-slate-500">
{aiSummary.points_forts.slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}
</ul>
</div>
<div className="flex-1">
<span className="font-bold text-rose-500 block mb-1">✗ Points Faibles</span>
<ul className="space-y-0.5 text-slate-500">
{aiSummary.points_faibles.slice(0, 2).map((p, i) => <li key={i}>• {p}</li>)}
</ul>
</div>
</div>'''

    replacement = '''<div className="space-y-3 text-[11px] leading-relaxed">
<p className="font-medium text-slate-750 italic bg-[#FAF8F5] p-3 rounded-lg border border-slate-200/40">
🔮 "{translatedSynthesis || aiSummary.synthèse_magique || 'Une belle découverte recommandée par O\\'gust.'}"
</p>

<div className="flex gap-4">
<div className="flex-1">
<span className="font-bold text-emerald-600 block mb-1">✓ Points Forts</span>
<ul className="space-y-0.5 text-slate-500">
{(aiSummary.points_forts || []).slice(0, 2).map((p: string, i: number) => <li key={i}>• {p}</li>)}
</ul>
</div>
<div className="flex-1">
<span className="font-bold text-rose-500 block mb-1">✗ Points Faibles</span>
<ul className="space-y-0.5 text-slate-500">
{(aiSummary.points_faibles || []).slice(0, 2).map((p: string, i: number) => <li key={i}>• {p}</li>)}
</ul>
</div>
</div>'''

    if target in content:
        content = content.replace(target, replacement)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"{filepath} patched successfully")
    else:
        # try more flexible patch
        content = content.replace('{aiSummary.points_forts.slice', '{(aiSummary.points_forts || []).slice')
        content = content.replace('{aiSummary.points_faibles.slice', '{(aiSummary.points_faibles || []).slice')
        content = content.replace('aiSummary?.synthèse_magique', '(aiSummary?.synthèse_magique || \"\")')
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Target not found, but fallback replace applied to {filepath}")

patch_file("src/App.tsx")
