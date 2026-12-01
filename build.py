"""Extrai espécies, spawns e tags de bioma de uma instância de modpack e gera site/data.json.

Ordem de camadas (a última vence, como no jogo): jar do Cobblemon -> outros mods -> datapacks (ordem alfabética).
Uso: python build.py "<pasta da instância>"
"""
import json, os, re, sys, zipfile
from pathlib import Path

inst = Path(sys.argv[1])
out = Path(__file__).parent / "site" / "data.json"
out.parent.mkdir(exist_ok=True)

SPECIES = re.compile(r"^data/([^/]+)/species/(.+)\.json$")
SPAWN = re.compile(r"^data/([^/]+)/spawn_pool_world/(.+)\.json$")
TAG = re.compile(r"^data/([^/]+)/tags/worldgen/biome/(.+)\.json$")
ADD = re.compile(r"^data/([^/]+)/species_additions/(.+)\.json$")   # alterações de espécie feitas por mods/datapacks


def layers():
    mods = sorted((inst / "mods").glob("*.jar"), key=lambda p: p.name.lower())
    cob = [m for m in mods if m.name.lower().startswith("cobblemon-fabric")]
    rest = [m for m in mods if m not in cob]
    dps = sorted((inst / "datapacks").glob("*.zip"), key=lambda p: p.name.lower())
    return cob + rest + dps


species, spawns, tags, additions = {}, {}, {}, []
for lay in layers():
    try:
        z = zipfile.ZipFile(lay)
    except Exception:
        continue
    for name in z.namelist():
        if not name.endswith(".json"):
            continue
        m = ADD.match(name)
        if m:
            try:
                additions.append(json.loads(z.read(name)))
            except Exception:
                pass
            continue
        m = SPECIES.match(name)
        if m:
            try:
                d = json.loads(z.read(name))
            except Exception:
                continue
            species[f"{m[1]}:{Path(m[2]).name}"] = d
            continue
        m = SPAWN.match(name)
        if m:
            try:
                d = json.loads(z.read(name))
            except Exception:
                continue
            spawns[f"{m[1]}/{m[2]}"] = (d, lay.name)
            continue
        m = TAG.match(name)
        if m:
            try:
                d = json.loads(z.read(name))
            except Exception:
                continue
            key = f"{m[1]}:{m[2]}"
            vals = []
            for v in d.get("values", []):
                vals.append(v["id"] if isinstance(v, dict) else v)
            if d.get("replace"):
                tags[key] = vals
            else:
                tags.setdefault(key, [])
                tags[key] += [v for v in vals if v not in tags[key]]


def apply_additions(species, additions):
    """species_additions: o Cobbleverse e mods alteram espécies sem reescrever o arquivo todo.
    'drops' e 'implemented' substituem; 'evolutions' são juntadas pelo id (mesmo id substitui, id novo acrescenta)."""
    n = 0
    for a in additions:
        key = str(a.get("target", ""))
        key = key if ":" in key else "cobblemon:" + key
        d = species.get(key)
        if not d:
            continue
        if "drops" in a:
            d["drops"] = a["drops"]; n += 1
        if "implemented" in a:
            d["implemented"] = a["implemented"]
        if a.get("evolutions"):
            ev = {e.get("id"): e for e in d.get("evolutions") or []}
            for e in a["evolutions"]:
                ev[e.get("id")] = e
            d["evolutions"] = list(ev.values())
    return n


print("species_additions aplicadas:", len(additions), "| drops alterados:", apply_additions(species, additions))


def resolve(tag, seen=None):
    seen = seen or set()
    if tag in seen:
        return []
    seen.add(tag)
    res = []
    for v in tags.get(tag, []):
        if v.startswith("#"):
            res += resolve(v[1:], seen)
        else:
            res.append(v)
    return res


# espécies
sp_out = {}
for key, d in species.items():
    if d.get("implemented") is False:
        continue
    sid = key.split(":")[1]
    bs = d.get("baseStats", {})
    stats = {
        "hp": bs.get("hp", 0), "atk": bs.get("attack", 0), "def": bs.get("defence", 0),
        "spa": bs.get("special_attack", 0), "spd": bs.get("special_defence", 0), "spe": bs.get("speed", 0),
    }
    gen = next((l for l in d.get("labels", []) if re.fullmatch(r"gen\d+\w*", l)), "")
    labels = [l for l in d.get("labels", []) if l != gen]
    sp_out[sid] = {
        "id": sid, "dex": d.get("nationalPokedexNumber", 0), "name": d.get("name", sid.title()),
        "types": [t for t in (d.get("primaryType"), d.get("secondaryType")) if t],
        "stats": stats, "bst": sum(stats.values()), "abilities": d.get("abilities", []),
        "gen": gen, "labels": labels,
        "evolves": bool(d.get("evolutions")), "preEvolution": d.get("preEvolution"),
        "catchRate": d.get("catchRate"),
        "ev": {k: v for k, v in zip(("hp", "atk", "def", "spa", "spd", "spe"),
               (d.get("evYield", {}).get(x, 0) for x in ("hp", "attack", "defence", "special_attack", "special_defence", "speed"))) if v},
    }

# spawns
sw_out = []
for path, (d, src) in sorted(spawns.items()):
    if d.get("enabled") is False:
        continue
    for s in d.get("spawns", []):
        if s.get("type", "pokemon") != "pokemon":
            continue
        pk = str(s.get("pokemon", "")).split()[0].lower()
        c = s.get("condition", {}) or {}
        ac = s.get("anticondition", {}) or {}
        sw_out.append({
            "pokemon": pk, "bucket": s.get("bucket"), "level": s.get("level"), "weight": s.get("weight"),
            "pos": s.get("spawnablePositionType"), "presets": s.get("presets", []),
            "cond": c, "anti": ac, "file": path, "src": src,
        })

used_tags = set()
for s in sw_out:
    for k in ("cond", "anti"):
        for b in s[k].get("biomes", []) or []:
            if b.startswith("#"):
                used_tags.add(b[1:])
tag_out = {t: resolve(t) for t in sorted(used_tags)}

manifest = json.loads((inst / "manifest.json").read_text(encoding="utf-8"))
meta = {
    "pack": manifest.get("name"), "version": manifest.get("version"),
    "mc": manifest.get("minecraft", {}).get("version"),
    "species": len(sp_out), "spawns": len(sw_out),
}
import extras

mc = extras.mc_lang(inst, meta["mc"])
cob_jar = next((l for l in layers() if l.name.lower().startswith("cobblemon-fabric")), None)
lang = extras.cobblemon_lang(cob_jar) if cob_jar else {}
bset, sset = set(), set()
for s in sw_out:
    for k in ("cond", "anti"):
        bset.update(s[k].get("biomes", []) or [])
        st = s[k].get("structures")
        sset.update([st] if isinstance(st, str) else (st or []))
sets = extras.smogon_sets(set(sp_out))
names = {"biomes": extras.biome_names(bset, mc), "structs": {x: extras.struct_name(x) for x in sset},
         "game": extras.game_names(sets, lang)}
names["game"]["natures"] = {k.split(".")[-1]: v for k, v in lang.items() if k.startswith("cobblemon.nature.") and k.count(".") == 2}
names["game"]["types"] = {k.split(".")[-1]: v for k, v in lang.items() if k.startswith("cobblemon.type.") and k.count(".") == 2}
names["game"]["abilityIds"] = {a.replace("h:", ""): lang["cobblemon.ability." + a.replace("h:", "")]
                                for s in sp_out.values() for a in s["abilities"]
                                if "cobblemon.ability." + a.replace("h:", "") in lang}
names["game"]["abilityDescIds"] = {a.replace("h:", ""): lang["cobblemon.ability." + a.replace("h:", "") + ".desc"]
                                    for s in sp_out.values() for a in s["abilities"]
                                    if "cobblemon.ability." + a.replace("h:", "") + ".desc" in lang}
import learn
learn.evolutions(species, sp_out, lang, mc)   # sp_out[id]['evo']: para quem evolui e como
print("pt_br Minecraft:", len(mc), "| Cobblemon:", len(lang), "| Smogon:", len(sets), "espécies")
payload = json.dumps({"meta": meta, "species": sp_out, "spawns": sw_out, "tags": tag_out,
                      "names": names, "sets": sets},
                     ensure_ascii=False, separators=(",", ":"))
out.write_text(payload, encoding="utf-8")
# data.js permite abrir index.html direto do disco (file://), sem servidor
(out.parent / "data.js").write_text("window.DATA=" + payload + ";", encoding="utf-8")
print(meta, "tags:", len(tag_out), "->", out, f"{out.stat().st_size/1024:.0f} KB")
# golpes aprendidos: arquivo separado, carregado só quando a ficha de um Pokémon é aberta
L = learn.learnsets(species, sp_out, lang)
(out.parent / "learnsets.js").write_text("window.LEARN=" + json.dumps(L, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")
print("Golpes:", len(L["moves"]), "| espécies com golpes:", len(L["sp"]), f"| {(out.parent / 'learnsets.js').stat().st_size / 1024:.0f} KB")
# Jornada (ginásios, Elite 4 e campeão das regiões)
import journey
move_pt = {k.split(".")[-1]: v for k, v in lang.items() if k.startswith("cobblemon.move.") and k.count(".") == 2}
abil_pt = {k.split(".")[-1]: v for k, v in lang.items() if k.startswith("cobblemon.ability.") and k.count(".") == 2}
J = journey.build(inst, mc, lang, set(sp_out), move_pt, abil_pt, None, icons_dir=out.parent / "icons",
                  spawnable={s["pokemon"] for s in sw_out})
(out.parent / "journey.js").write_text("window.JOURNEY=" + json.dumps(J, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")
print("Jornada:", {r["id"]: len(r["steps"]) for r in J["regions"]}, "itens:", len(J["items"]), "ícones:", len(J["icons"]))
missing = sorted({s["pokemon"] for s in sw_out if s["pokemon"] not in sp_out})
print("spawns sem espécie:", len(missing), missing[:15])
