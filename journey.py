"""Extrai a "Jornada" (ginásios, Elite 4, campeão) das 4 regiões do COBBLEVERSE e gera site/journey.js.

Lê, da instância do modpack:
  - advancements de treinadores (ordem = cadeia de "parent", insígnia, id do treinador)
  - times dos treinadores (pacote do RCT mod)
  - trocas do cartógrafo (item-chave + mapa vazio -> mapa do ginásio) e receitas dos itens-chave
  - receita da mesa de cartografia de cada região, mapa do primeiro ginásio (loot table)
Regiões extras (Johto/Hoenn/Sinnoh) ficam em datapacks/extra; só entram se existirem.
"""
import glob, json, re, zipfile
from pathlib import Path

REGIONS = [
    ("kanto", "Kanto", ["COBBLEVERSE-DP-*-CF.zip"], False),
    ("johto", "Johto", ["extra/COBBLEVERSE-Johto-DP.zip"], True),
    ("hoenn", "Hoenn", ["extra/COBBLEVERSE-Hoenn-DP.zip"], True),
    ("sinnoh", "Sinnoh", ["extra/COBBLEVERSE-Sinnoh-DP.zip"], True),
]


def _find(inst, patterns):
    for p in patterns:
        hits = sorted(glob.glob(glob.escape(str(inst / "datapacks")) + "/" + p.replace("/", "\\")))
        if hits:
            return Path(hits[-1])
    return None


def _jload(z, name):
    try:
        return json.loads(z.read(name))
    except Exception:
        return None


def strip_codes(s):
    # remove códigos de cor do Minecraft (§e), inclusive quando vierem escritos como §e
    return re.sub(r"(?:§|\\u00a7)[0-9a-fk-or]", "", s or "", flags=re.I).strip()


def extract_icons(inst, item_ids, icons_dir):
    """Copia as texturas (PNG) dos itens usados para icons_dir. Procura nos resource packs do modpack,
    depois nos mods e por fim no jar do Minecraft. As texturas NÃO são versionadas (ver .gitignore)."""
    inst = Path(inst)
    sources = (sorted(glob.glob(glob.escape(str(inst / "resourcepacks")) + "/*.zip"), key=lambda p: ("COBBLEVERSE" not in p, p))
               + sorted(glob.glob(glob.escape(str(inst / "mods")) + "/*.jar")))
    # jar do Minecraft (launcher do CurseForge)
    for base in (inst.parents[1] / "Install", inst.parents[0] / "Install"):
        sources += glob.glob(glob.escape(str(base / "versions")) + "/1.21*/1.21*.jar")
    idx = {}   # (ns, basename) -> (zip path, member), preferindo textures/item sobre textures/block
    for src in sources:
        try:
            z = zipfile.ZipFile(src)
        except Exception:
            continue
        for member in z.namelist():
            m = re.match(r"assets/([^/]+)/textures/(item|block)/(?:.+/)?([^/]+)\.png$", member)
            if not m:
                continue
            k = (m[1], m[3])
            if k not in idx or (idx[k][2] == "block" and m[2] == "item"):
                idx[k] = (src, member, m[2])
    # o grupo "tábuas" usa a tábua de carvalho; a bússola do Minecraft só tem quadros numerados
    alias = {"minecraft:planks": "minecraft:oak_planks", "#minecraft:planks": "minecraft:oak_planks",
             "minecraft:compass": "minecraft:compass_16"}
    icons_dir = Path(icons_dir)
    icons_dir.mkdir(parents=True, exist_ok=True)
    out = {}
    for iid in sorted(item_ids):
        real = alias.get(iid, iid).lstrip("#")
        ns, _, path = real.partition(":")
        hit = idx.get((ns, path.split("/")[-1]))
        if not hit:
            continue
        fn = f"{ns}__{path.replace('/', '_')}.png"
        try:
            (icons_dir / fn).write_bytes(zipfile.ZipFile(hit[0]).read(hit[1]))
            out[iid] = "icons/" + fn
        except Exception:
            pass
    return out


def kind_of(slug):
    slug = re.sub(r"^defeat_", "", slug)
    if "champion" in slug:
        return "champion"
    if slug.startswith("elite_") or "league" in slug:
        return "elite"
    if re.match(r"(commander|boss)_", slug):
        return "team"
    return "gym"


class Names:
    """Nomes de itens: pt (Minecraft/Cobblemon) com fallback em inglês (resource pack do modpack)."""

    def __init__(self, inst, mc_pt, cob_pt):
        self.mc_pt, self.cob_pt, self.en, self.pt_extra = mc_pt, cob_pt, {}, {}
        # nomes dos itens do Mega Showdown (Mega Stones etc.): en e, se houver, pt
        for jar in glob.glob(glob.escape(str(inst / "mods")) + "/mega_showdown*.jar"):
            try:
                z = zipfile.ZipFile(jar)
                for n in z.namelist():
                    if re.search(r"assets/mega_showdown/lang/(en_us|pt_br)\.json$", n):
                        d = json.loads(z.read(n))
                        (self.pt_extra if n.endswith("pt_br.json") else self.en).update(d)
            except Exception:
                pass
        for rp in glob.glob(glob.escape(str(inst / "resourcepacks")) + "/COBBLEVERSE*.zip"):
            try:
                z = zipfile.ZipFile(rp)
            except Exception:
                continue
            for n in z.namelist():
                if re.search(r"lang/en_us\.json$", n):
                    try:
                        self.en.update(json.loads(z.read(n)))
                    except Exception:
                        pass
        for jar in glob.glob(glob.escape(str(inst / "mods")) + "/LumyMon*.jar") + glob.glob(glob.escape(str(inst / "mods")) + "/Legendary*.jar"):
            try:
                z = zipfile.ZipFile(jar)
                for n in z.namelist():
                    if re.search(r"lang/en_us\.json$", n):
                        for k, v in json.loads(z.read(n)).items():
                            self.en.setdefault(k, v)
            except Exception:
                pass

    def item(self, iid):
        ns, _, path = iid.partition(":")
        keys = [f"item.{ns}.{path}", f"block.{ns}.{path}"]
        pt = next((self.mc_pt.get(k) or self.cob_pt.get(k) or self.pt_extra.get(k) for k in keys
                   if self.mc_pt.get(k) or self.cob_pt.get(k) or self.pt_extra.get(k)), None)
        en = next((self.en[k] for k in keys if k in self.en), None)
        pretty = path.replace("_", " ").title()
        out = {"pt": pt or en or pretty, "en": en or pretty}
        # descrição do efeito (texto do jogo, em pt quando existir)
        desc = next((d for k in keys for d in (self.cob_pt.get(k + ".tooltip"), self.pt_extra.get(k + ".tooltip"),
                                                 self.en.get(k + ".tooltip")) if d), None)
        if desc:
            out["desc"] = desc
        return out


def recipe_ingredients(r):
    """Receita -> {'tipo': 'shaped'|'shapeless', 'pattern': [...], 'ing': [{id, n, tag}]}"""
    t = (r.get("type") or "").replace("minecraft:", "")
    out = {"type": "shaped" if "shaped" in t and "shapeless" not in t else "shapeless", "pattern": r.get("pattern"), "ing": []}
    def ref(v):
        if isinstance(v, list):
            v = v[0]
        if isinstance(v, str):
            return {"id": v, "tag": v.startswith("#")}
        if "item" in v:
            return {"id": v["item"], "tag": False}
        if "tag" in v:
            return {"id": v["tag"], "tag": True}
        return {"id": str(v), "tag": False}
    if r.get("pattern"):
        key = {k: ref(v) for k, v in r.get("key", {}).items()}
        counts = {}
        for row in r["pattern"]:
            for ch in row:
                if ch in key:
                    counts[ch] = counts.get(ch, 0) + 1
        out["ing"] = [dict(key[c], n=n) for c, n in counts.items()]
        out["grid"] = [[(key[ch]["id"] if ch in key else None) for ch in row] for row in r["pattern"]]
    else:
        agg = {}
        for v in r.get("ingredients", []):
            x = ref(v)
            agg[x["id"]] = agg.get(x["id"], {"id": x["id"], "tag": x["tag"], "n": 0})
            agg[x["id"]]["n"] += 1
        out["ing"] = list(agg.values())
    return out


def item_id(held):
    """Item segurado pelo treinador -> id completo. Alguns já vêm com namespace (ex.: mega_showdown:absolite)."""
    return held if ":" in held else "cobblemon:" + held


def rct_levelcap(inst):
    """Regra do level cap do RCT mod, lida de config/rctmod-server.toml (seção [Players]).
    cap = nível do Pokémon mais forte do PRÓXIMO treinador obrigatório da série + relativeLevelCap;
    initialLevelCap é o piso do primeiro treinador. Devolve None se o arquivo não existir."""
    try:
        t = (Path(inst) / "config" / "rctmod-server.toml").read_text(encoding="utf-8")
    except Exception:
        return None
    t = "\n".join(l for l in t.splitlines() if not l.strip().startswith("#"))

    def num(key, default):
        m = re.search(rf"^\s*{key}\s*=\s*(-?\d+)", t, re.M)
        return int(m[1]) if m else default
    over = re.search(r"^\s*allowOverLeveling\s*=\s*(true|false)", t, re.M)
    return {"initial": num("initialLevelCap", 15), "relative": num("relativeLevelCap", 0),
            "allowOverLeveling": bool(over and over[1] == "true")}


def build(inst, mc_pt, cob_pt, species_ids, move_pt, ability_pt, item_pt_for_team, icons_dir=None, spawnable=()):
    inst = Path(inst)
    lc = rct_levelcap(inst)
    rct_path = _find(inst, ["COBBLEVERSE-RCT-DP-*.zip"])
    rct = zipfile.ZipFile(rct_path) if rct_path else None
    rp_en = {}
    names = Names(inst, mc_pt, cob_pt)
    # papel + bússola: receita padrão do Minecraft para o mapa vazio
    used_items, used_moves, used_abil = {"minecraft:paper", "minecraft:compass", "minecraft:map"}, set(), set()
    regions = []
    for rid, rname, pats, optional in REGIONS:
        pack = _find(inst, pats)
        if not pack:
            continue
        z = zipfile.ZipFile(pack)
        n = z.namelist()
        # ---- advancements -> ordem ----
        adv = {}
        for x in n:
            m = re.match(rf"data/cobbleverse/advancement/trainer/{rid}/(.+)\.json$", x)
            if m:
                d = _jload(z, x)
                if d:
                    adv[m[1]] = d
        parents = {k: (v.get("parent") or "").split("/")[-1].replace(".json", "") for k, v in adv.items()}
        # cada raiz inicia uma trilha; a que tem o campeão é a principal, as outras são missões paralelas
        children = {p: k for k, p in parents.items() if p in adv}
        chains = []
        for root in [k for k, p in parents.items() if p not in adv]:
            ch, cur = [], root
            while cur and cur not in ch:
                ch.append(cur); cur = children.get(cur)
            chains.append(ch)
        chains.sort(key=lambda ch: (not any("champion" in s for s in ch), -len(ch)))
        order = [s for ch in chains for s in ch]
        track = {s: ("main" if i == 0 else "side") for i, ch in enumerate(chains) for s in ch}
        order += [k for k in adv if k not in order]
        for k in adv:
            track.setdefault(k, "side")
        # ---- cartógrafo ----
        trades = {}
        tf = [x for x in n if re.search(rf"lumymon/trades/{rid}_cartographer\.json$", x)]
        if tf:
            td = _jload(z, tf[0]) or {}
            for tier in td.get("tiers", []):
                for g in tier.get("groups", []):
                    for t in g.get("trades", []):
                        res = t.get("result", {})
                        fn = {f.get("function"): f for f in res.get("functions", [])}
                        dest = (fn.get("minecraft:exploration_map") or {}).get("destination", "")
                        dec = (fn.get("minecraft:exploration_map") or {}).get("decoration", "")
                        rad = (fn.get("minecraft:exploration_map") or {}).get("search_radius")
                        nm = strip_codes(str((fn.get("minecraft:set_name") or {}).get("name", "")))
                        key = dest.split(":")[-1]
                        trades[key] = {"cost": t.get("cost_a", {}).get("name"), "costB": (t.get("cost_b") or {}).get("name"),
                                       "name": nm, "deco": dec.split(":")[-1].replace("_gym", ""), "radius": rad}
        # ---- receitas lumymon (item-chave, mesa) ----
        recipes = {}
        for x in n:
            m = re.match(r"data/lumymon/recipe/(.+)\.json$", x)
            if m:
                r = _jload(z, x)
                if r and isinstance(r.get("result"), dict):
                    recipes[r["result"].get("id", "")] = recipe_ingredients(r)
        table = next((v for k, v in recipes.items() if k.endswith("cartography_table") and k.startswith(f"lumymon:{rid}")), None)
        table_id = next((k for k in recipes if k.startswith(f"lumymon:{rid}") and k.endswith("cartography_table")), None)
        # ---- mapa do primeiro ginásio ----
        first = None
        for x in n:
            if re.search(r"loot_table/(.*gym_map)\.json$", x) and (rid == "kanto" and x.endswith("/gym_map.json") or x.endswith(f"/{rid}_gym_map.json")):
                lt = _jload(z, x)
                txt = json.dumps(lt, ensure_ascii=False)
                dest = re.search(r'"destination":\s*"([^"]+)"', txt)
                nm = re.findall(r'"text":\s*"([^"]+)"', txt)
                first = {"dest": dest[1].split(":")[-1] if dest else None, "name": strip_codes(nm[0]) if nm else None}
        steps = []
        for i, slug in enumerate(order):
            d = adv[slug]
            tid = (list(d.get("criteria", {}).values())[0].get("conditions", {}).get("trainer_ids") or [slug])[0]
            icon = (d.get("display", {}).get("icon") or {}).get("id")
            title_key = d["display"]["title"].get("translate") if isinstance(d["display"]["title"], dict) else None
            desc_key = d["display"]["description"].get("translate") if isinstance(d["display"]["description"], dict) else None
            tr = rct.read(f"data/rctmod/trainers/{tid}.json") if rct and f"data/rctmod/trainers/{tid}.json" in rct.namelist() else None
            team = []
            if tr:
                td = json.loads(tr)
                for p in td.get("team", []):
                    held = p.get("heldItem") or []
                    held = held[0] if isinstance(held, list) and held else (held or None)
                    mv = p.get("moveset", [])
                    team.append({"species": p.get("species"), "level": p.get("level"), "moves": mv, "item": held,
                                 "itemId": item_id(held) if held else None,
                                 "ability": p.get("ability"), "nature": p.get("nature")})
                    used_moves.update(mv)
                    if held: used_items.add(item_id(held))
                    if p.get("ability"): used_abil.add(p["ability"])
            # gym key (item-chave) e mapa: associa pelo trecho do id do treinador
            gkey = next((k for k in trades if tid.split("_", 1)[-1] in k or tid in k), None)
            trade = trades.get(gkey) if gkey else None
            keyrecipe = recipes.get(trade["cost"]) if trade else None
            for it in ([trade["cost"], trade["costB"]] if trade else []):
                if it: used_items.add(it)
            if keyrecipe:
                for ing in keyrecipe["ing"]:
                    used_items.add(ing["id"].lstrip("#"))
            steps.append({
                "slug": slug, "order": i + 1, "track": track.get(slug, "main"), "kind": kind_of(slug), "trainer": tid,
                "title_key": title_key, "desc_key": desc_key, "badge": icon,
                "team": team, "maxLevel": max([p["level"] or 0 for p in team] or [0]),
                "map": ({"cost": trade["cost"], "costB": trade["costB"], "name": trade["name"], "deco": trade["deco"],
                         "radius": trade["radius"], "dest": gkey, "recipe": keyrecipe} if trade else None),
                "firstMap": bool(first and gkey and first["dest"] == gkey),
            })
            if icon: used_items.add(icon)
        if table: used_items.update(i["id"].lstrip("#") for i in table["ing"])
        if table_id: used_items.add(table_id)
        # level cap enquanto este treinador é o PRÓXIMO da série: nível do Pokémon mais forte dele + relativeLevelCap.
        # O primeiro treinador nunca fica abaixo de initialLevelCap. A trilha paralela não entra na conta.
        if lc:
            for k, s in enumerate([s for s in steps if s["track"] == "main"]):
                cap = s["maxLevel"] + lc["relative"]
                if k == 0:
                    cap = max(cap, lc["initial"])
                s["cap"] = min(100, cap)
        regions.append({"id": rid, "name": rname, "optional": optional, "table": ({"id": table_id, "recipe": table} if table else None),
                        "firstMap": first, "steps": steps})
    # ---- como conseguir cada item (receita, drops, baús, loja), lido dos arquivos do modpack ----
    import item_sources
    src = item_sources.build(inst, [i for i in used_items if not i.startswith(("minecraft:", "#"))], spawnable)
    for iid, s in src.items():   # itens relacionados também precisam de nome e ícone (ingredientes e o que se faz com ele)
        used_items.add(iid)
        used_items.update(s["usedIn"])
        used_items.update(a for rec in s["craft"] for ing in rec["ing"] for a in ing["alts"] if not a.startswith("#"))
    # ---- textos (en) dos advancements e nomes de itens ----
    tr_en = {k: v for k, v in names.en.items() if k.startswith("advancements.cobbleverse.")}
    return {
        "regions": regions,
        "levelCap": lc,
        "text": tr_en,
        "items": {i: names.item(i) for i in sorted(used_items)},
        "itemSrc": src, "tagNames": item_sources.TAGS_PT, "recipeNames": item_sources.RECIPE_PT,
        "icons": extract_icons(inst, used_items, icons_dir) if icons_dir else {},
        "moves": {m: move_pt.get(m) for m in used_moves if move_pt.get(m)},
        "abilities": {a: ability_pt.get(a) for a in used_abil if ability_pt.get(a)},
    }
