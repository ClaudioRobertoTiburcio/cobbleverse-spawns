"""Acompanha os planos de luta revisados à mão (site/plans.js).

  python tools/plans_todo.py              lista os próximos 10 a escrever, por prioridade
  python tools/plans_todo.py --n 25       lista mais
  python tools/plans_todo.py --species garchomp   mostra as montagens de um Pokémon e se já estão revisadas
  python tools/plans_todo.py --stats      resumo de cobertura
  python tools/plans_todo.py --check      confere o plans.js (espécie/montagem existem? [[termos]] reconhecidos?)

Prioridade: Pokémon que já têm dica manual (guides.js) primeiro; depois formatos mais jogados (OU, Ubers, UU...);
depois maior total de stats. Montagens de formatos muito esquisitos ficam por último.
Precisa do site/data.json (gerado pelo build.py).
"""
import argparse, io, json, re, sys
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
FMT_ORDER = ["ou", "ubers", "uu", "ru", "nu", "pu", "zu", "lc", "monotype", "doubles", "nationaldex"]


def load_js_object(path):
    """Lê `window.X = {...};` como JSON (ignora comentários // no começo)."""
    if not path.exists():
        return {}
    txt = path.read_text(encoding="utf-8")
    txt = txt[txt.index("="):]
    a, b = txt.index("{"), txt.rindex("}")
    body = re.sub(r"^\s*//.*$", "", txt[a:b + 1], flags=re.M)
    return json.loads(body)


def fmt_rank(f):
    return FMT_ORDER.index(f) if f in FMT_ORDER else len(FMT_ORDER)


def reviewed(plans, sid, x):
    p = plans.get(sid, {})
    return (f"{x['fmt']}:{x['name']}" in p) or (x["name"] in p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=10)
    ap.add_argument("--species")
    ap.add_argument("--stats", action="store_true")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    data = json.loads((SITE / "data.json").read_text(encoding="utf-8"))
    S, SETS, N = data["species"], data["sets"], data["names"]["game"]
    plans = load_js_object(SITE / "plans.js")
    gtxt = (SITE / "guides.js").read_text(encoding="utf-8") if (SITE / "guides.js").exists() else ""
    guides = set(re.findall(r"^\s*([a-z0-9]+)\s*:\s*\"", gtxt, flags=re.M))   # guides.js não é JSON estrito: só pegamos os ids

    if a.check:
        bad = 0
        for sid, sets in plans.items():
            if sid not in S:
                print(f"[erro] espécie desconhecida: {sid}"); bad += 1; continue
            names = {x["name"] for x in SETS.get(sid, [])} | {f"{x['fmt']}:{x['name']}" for x in SETS.get(sid, [])}
            for name, p in sets.items():
                if name not in names:
                    print(f"[erro] {sid}: montagem '{name}' não existe no Smogon (nomes: {sorted({x['name'] for x in SETS.get(sid, [])})})"); bad += 1
                if not p.get("passos"):
                    print(f"[erro] {sid}/{name}: sem 'passos'"); bad += 1
                if not p.get("autores"):
                    print(f"[erro] {sid}/{name}: sem 'autores' (todo plano deve creditar quem escreveu a análise no Smogon)"); bad += 1
                txt = " ".join([p.get("posicao", ""), p.get("cuidado", "")] + p.get("passos", []))
                for term in re.findall(r"\[\[(.+?)\]\]", txt):
                    if not any(term in N.get(k, {}) for k in ("moves", "items", "abilities")):
                        print(f"[aviso] {sid}/{name}: [[{term}]] sem tradução (vai aparecer só em inglês; confira a grafia)")
        print("OK, nenhum erro." if not bad else f"{bad} erro(s).")
        return

    allsets = [(sid, x) for sid, lst in SETS.items() if sid in S for x in lst]
    done = [(sid, x) for sid, x in allsets if reviewed(plans, sid, x)]

    if a.stats:
        print(f"Montagens do Smogon: {len(allsets)} em {len(SETS)} Pokémon")
        print(f"Revisadas à mão:     {len(done)} ({len(done) / max(1, len(allsets)):.1%})")
        for f in FMT_ORDER:
            t = [1 for sid, x in allsets if x["fmt"] == f]
            d = [1 for sid, x in done if x["fmt"] == f]
            if t: print(f"  {f:<12} {len(d):>3}/{len(t)}")
        return

    if a.species:
        s = S[a.species]
        print(f"{s['name']} ({'/'.join(s['types'])}, total {s['bst']}, dica manual: {'sim' if a.species in guides else 'não'})")
        for x in SETS.get(a.species, []):
            mark = "✔ revisado" if reviewed(plans, a.species, x) else "· falta"
            print(f"\n[{mark}] {x['name']}  (formato {x['fmt']}{', forma ' + x['form'] if x.get('form') else ''})")
            print(f"   golpes:     {' | '.join(x['moves'])}")
            print(f"   item:       {x['item']}   habilidade: {x['ability']}   natureza: {x['nature']}")
            print(f"   EVs:        {x['evs']}   tera: {x.get('tera') or '-'}")
        print(f"\nHabilidades da espécie: {s['abilities']}  (h: = oculta)")
        return

    todo = [(sid, x) for sid, x in allsets if not reviewed(plans, sid, x)]
    todo.sort(key=lambda t: (t[0] not in guides, fmt_rank(t[1]["fmt"]), bool(t[1].get("form")), -S[t[0]]["bst"], t[0]))
    print(f"Faltam {len(todo)} montagens ({len(done)} já com resumo do Smogon). Próximas {a.n}:")
    print("Atenção: só escreva plano para montagens que TÊM análise escrita no Smogon. Para listar só essas:")
    print("  python tools/smogon_analyses.py --next 10\n")
    for sid, x in todo[:a.n]:
        s = S[sid]
        print(f"- {sid} / \"{x['name']}\"  [{x['fmt']}]  {'/'.join(s['types'])}  total {s['bst']}"
              f"{'  (forma ' + x['form'] + ')' if x.get('form') else ''}{'  *dica manual*' if sid in guides else ''}")
        print(f"    {' | '.join(x['moves'])}  ::  {x['item']}  ::  {x['ability']}  ::  {x['nature']}")


if __name__ == "__main__":
    main()
