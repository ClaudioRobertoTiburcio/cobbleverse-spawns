"""Baixa as análises escritas do Smogon (espelho do projeto pkmn) e mostra o texto de cada montagem em texto puro.

  python tools/smogon_analyses.py --coverage                 quantas das nossas montagens têm análise escrita
  python tools/smogon_analyses.py --species garchomp         texto das análises de um Pokémon (para resumir em pt-BR)
  python tools/smogon_analyses.py --next 10                  próximas montagens com análise e sem plano em plans.js

O arquivo (9 MB) é guardado em tools/.cache/ (fora do git). O texto é de autoria dos jogadores do Smogon:
não deve ser republicado por inteiro; use para escrever resumos curtos, com crédito e link.
"""
import argparse, html, io, json, re, sys, urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "tools" / ".cache" / "analyses_gen9.json"
URL = "https://pkmn.github.io/smogon/data/analyses/gen9.json"
sys.path.insert(0, str(Path(__file__).parent))
from plans_todo import load_js_object, reviewed, fmt_rank  # noqa: E402


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def load_analyses():
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        print("Baixando análises do Smogon (9 MB)…", file=sys.stderr)
        with urllib.request.urlopen(URL, timeout=120) as r:
            CACHE.write_bytes(r.read())
    return json.loads(CACHE.read_text(encoding="utf-8"))


class Plain(HTMLParser):
    def __init__(self):
        super().__init__(); self.out = []
    def handle_starttag(self, tag, attrs):
        if tag in ("p", "br", "ul", "ol", "h1", "h2", "h3", "h4"): self.out.append("\n")
        if tag == "li": self.out.append("\n- ")
        if tag in ("h1", "h2", "h3", "h4", "strong", "b"): self.out.append("**")
    def handle_endtag(self, tag):
        if tag in ("h1", "h2", "h3", "h4", "strong", "b"): self.out.append("**")
    def handle_data(self, d): self.out.append(d)


def plain(h):
    p = Plain(); p.feed(h)
    t = html.unescape("".join(p.out))
    return re.sub(r"\n{3,}", "\n\n", re.sub(r"[ \t]+", " ", t)).strip()


def analysis_for(A, name_by_id, sid, x):
    """Acha a análise de uma montagem nossa: mesma espécie (ou forma), mesmo formato, mesmo nome."""
    for sp_name, fmts in A.items():
        if sid not in (norm(sp_name), norm(sp_name.split("-")[0])): continue
        if x.get("form") and norm(sp_name) != norm(x["form"]): continue
        if not x.get("form") and "-" in sp_name and norm(sp_name) != sid: continue
        f = fmts.get(x["fmt"])
        if f and x["name"] in f.get("sets", {}):
            s = f["sets"][x["name"]]
            return {"species": sp_name, "text": plain(s.get("description", "")), "credits": f.get("credits", {})}
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--coverage", action="store_true")
    ap.add_argument("--species")
    ap.add_argument("--next", type=int)
    a = ap.parse_args()
    data = json.loads((ROOT / "site" / "data.json").read_text(encoding="utf-8"))
    S, SETS = data["species"], data["sets"]
    A = load_analyses()
    plans = load_js_object(ROOT / "site" / "plans.js")

    if a.coverage:
        tot = com = 0; porfmt = {}
        for sid, lst in SETS.items():
            for x in lst:
                tot += 1
                r = analysis_for(A, None, sid, x)
                ok = bool(r and r["text"])
                com += ok
                t = porfmt.setdefault(x["fmt"], [0, 0]); t[1] += 1; t[0] += ok
        print(f"Montagens nossas: {tot} | com análise escrita no Smogon: {com} ({com / tot:.0%})")
        for f, (c, t) in sorted(porfmt.items(), key=lambda kv: fmt_rank(kv[0])):
            print(f"  {f:<22} {c:>3}/{t}")
        return

    if a.species:
        for x in SETS.get(a.species, []):
            r = analysis_for(A, None, a.species, x)
            print(f"\n===== {S[a.species]['name']} / {x['name']} [{x['fmt']}] =====")
            if not r or not r["text"]:
                print("(sem análise escrita no Smogon)"); continue
            print(f"autor(es): {r['credits'].get('writtenBy')}\n")
            print(r["text"])
        return

    todo = []
    for sid, lst in SETS.items():
        for x in lst:
            if reviewed(plans, sid, x): continue
            r = analysis_for(A, None, sid, x)
            if r and r["text"]:
                todo.append((fmt_rank(x["fmt"]), -S[sid]["bst"], sid, x, r))
    todo.sort(key=lambda t: t[:3])
    print(f"{len(todo)} montagens com análise e sem plano. Próximas {a.next}:")
    for _, _, sid, x, r in todo[:a.next]:
        print(f"- {sid} / {x['name']} [{x['fmt']}] ({len(r['text'])} caracteres)")


if __name__ == "__main__":
    main()
