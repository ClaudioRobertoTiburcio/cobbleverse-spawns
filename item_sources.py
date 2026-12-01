"""Como conseguir cada item da Jornada, lido dos arquivos do modpack (nada de conhecimento de cabeça).

Para cada item levanta:
  craft   receitas cujo resultado é o item (com alternativas de ingrediente)
  usedIn  itens que usam este como ingrediente
  drops   Pokémon que soltam o item ao serem derrotados, com a porcentagem
  chests  tabelas de loot onde ele aparece: baús de estruturas, casas dos vilarejos e recompensa de treinadores
  shop    lojas do CobbleDollars (config/cobbledollars). 'shop' = o jogador COMPRA; 'bank' = o jogador VENDE.

As camadas são empilhadas como no jogo (jar do Cobblemon, outros mods, datapacks; a última vence).
"""
import glob, json, re, zipfile
from collections import defaultdict
from pathlib import Path

RARITY_PT = {"common": "comum", "uncommon": "incomum", "rare": "raro", "epic": "épico", "legendary": "lendário",
             "team_rocket": "Team Rocket"}

# grupos de ingredientes (tags) que aparecem nas receitas
TAGS_PT = {
    "c:bones": "Ossos", "c:bricks/normal": "Tijolos", "c:concretes": "Concreto", "c:drinks/milk": "Leite",
    "c:dusts/redstone": "Pó de redstone", "c:feathers": "Penas", "c:gems/amethyst": "Ametista", "c:gems/diamond": "Diamante",
    "c:gems/lapis": "Lápis-lazúli", "c:gems/prismarine": "Prismarinho", "c:gems/quartz": "Quartzo", "c:gunpowders": "Pólvora",
    "c:ingots/copper": "Barra de cobre", "c:ingots/gold": "Barra de ouro", "c:ingots/iron": "Barra de ferro",
    "c:leathers": "Couro", "c:nuggets/gold": "Pepita de ouro", "c:nuggets/iron": "Pepita de ferro",
    "c:raw_materials/gold": "Ouro bruto", "c:rods/blaze": "Vara de blaze", "c:seeds": "Sementes (qualquer)",
    "c:slime_balls": "Bola de slime", "c:storage_blocks/iron": "Bloco de ferro", "c:strings": "Linha",
    "cobblemon:tier_1_poke_ball_materials": "Material de Poké Bola (tier 1)", "minecraft:buttons": "Botões (qualquer)",
    "minecraft:planks": "Tábuas (qualquer)", "minecraft:wool": "Lã (qualquer cor)",
}
RECIPE_PT = {"crafting_shaped": "Bancada de trabalho", "crafting_shapeless": "Bancada de trabalho (sem formato fixo)",
             "smelting": "Fornalha", "blasting": "Alto-forno", "stonecutting": "Cortador de pedra",
             "cobblemon:cooking_pot_shapeless": "Panela de cozinha (Cobblemon)"}

_VANILLA = {"abandoned_mineshaft": "mina abandonada", "ancient_city": "Cidade Antiga", "ancient_city_ice_box": "Cidade Antiga (caixa de gelo)",
            "bastion_hoglin_stable": "bastião (estábulo)", "bastion_other": "bastião", "bastion_treasure": "bastião (tesouro)",
            "end_city_treasure": "Cidade do End", "igloo_chest": "iglu", "jungle_temple": "templo da selva",
            "nether_bridge": "fortaleza do Nether", "pillager_outpost": "posto de saqueadores", "simple_dungeon": "masmorra",
            "stronghold_corridor": "fortaleza subterrânea", "stronghold_crossing": "fortaleza subterrânea",
            "trial_chambers/corridor": "câmaras de provação", "underwater_ruin_big": "ruína subaquática grande",
            "woodland_mansion": "mansão da floresta"}
_VILLAGE = {"butcher": "açougueiro", "fisher": "pescador", "plains_house": "casa (planície)", "savanna_house": "casa (savana)",
            "shepherd": "pastor", "taiga_house": "casa (taiga)", "weaponsmith": "ferreiro de armas"}
_BCA = {"attic": "sótão", "sittingroom": "sala de estar", "workshop": "oficina", "gardening": "jardinagem", "bedroom": "quarto"}


def _pretty(s):
    return re.sub(r"\s+", " ", s.replace("_", " ").replace("/", " ")).strip()


def categorize(root):
    """Tabela de loot raiz -> (categoria, rótulo em pt, detalhe) ou None para ignorar (ex.: bloco que solta a si mesmo)."""
    ns, _, p = root.partition(":")
    if ns == "bca" and p.startswith("general/"):
        return ("vila_pokemon", "Casas dos vilarejos Pokémon", _BCA.get(p.split("/")[1], _pretty(p.split("/")[1])))
    if ns == "minecraft" and p.startswith("chests/village/"):
        k = re.sub(r"^village_", "", p.split("/")[-1])
        return ("vila", "Casas das vilas comuns do Minecraft", _VILLAGE.get(k, _pretty(k)))
    if ns == "minecraft" and p.startswith("chests/"):
        k = p[len("chests/"):]
        return ("estrutura", "Baús de estruturas do Minecraft", _VANILLA.get(k, _pretty(k)))
    if ns == "repurposed_structures":
        return ("estrutura", "Baús de estruturas do Minecraft", "masmorra do oceano (Repurposed Structures)")
    if ns == "cobblemon" and p.startswith("blocks/"):
        k = p.split("/")[1]
        if k.startswith("potted_"):
            return None
        if k.endswith("_berry") or k.endswith("_herb"):
            return ("planta", "Colhido de plantas (berry e ervas)", None)
        return None
    if ns == "cobblemon" and p.startswith("ruins/"):
        return ("ruinas", "Ruínas e baús dourados do Cobblemon", None)
    if ns == "cobblemon" and (p.startswith("fossils/")):
        return ("fosseis", "Sítios de fósseis do Cobblemon", None)
    if ns == "cobblemon" and p.startswith("shipwreck_coves/"):
        return ("naufragio", "Enseadas de naufrágio do Cobblemon", None)
    if ns == "cobblemon" and p.startswith("villages/"):
        return ("pokecenter", "Centros Pokémon das vilas", None)
    if ns == "cobblemon" and p.startswith("alpha/"):
        return ("alpha", "Recompensa de Pokémon Alfa", None)
    if ns == "cobblemon" and p.startswith("fishing/"):
        return ("pesca", "Pescaria", None)
    if ns == "cobblemonraiddens":
        return ("raid", "Recompensa de Raid Dens", _pretty(p.split("/")[-1]).replace("tier ", "nível ").replace("one", "1").replace("five", "5"))
    if ns == "cobbleverse":
        return ("cobbleverse", "Estruturas do Cobbleverse", _pretty(p.split("/")[-1]))
    if ns == "legendarymonuments":
        return ("lendarios", "Monumentos lendários", None)
    if ns == "mega_showdown":
        return ("mega", "Estruturas do Mega Showdown", _pretty(p.split("/")[0]))
    return ("outros", "Outras tabelas de loot", root)


def group_chests(roots, trainer_rarities):
    """Junta as raízes em categorias com uma lista curta de lugares."""
    cats = {}
    for r in roots:
        c = categorize(r)
        if not c:
            continue
        key, label, where = c
        e = cats.setdefault(key, {"cat": key, "label": label, "where": [], "n": 0})
        e["n"] += 1
        if where and where not in e["where"]:
            e["where"].append(where)
    out = sorted(cats.values(), key=lambda e: list(dict.fromkeys(
        ["vila_pokemon", "vila", "estrutura", "planta", "ruinas", "fosseis", "naufragio", "pokecenter", "raid", "alpha", "pesca",
         "cobbleverse", "lendarios", "mega", "outros"])).index(e["cat"]))
    for e in out:
        e["where"] = e["where"][:10]
    if trainer_rarities:
        out.append({"cat": "trainer", "label": "Recompensa ao vencer treinadores NPC",
                    "where": [RARITY_PT.get(r, r) for r in sorted(trainer_rarities)], "n": len(trainer_rarities)})
    return out


def _layers(inst):
    mods = sorted(glob.glob(glob.escape(str(inst / "mods")) + "/*.jar"), key=str.lower)
    cob = [m for m in mods if Path(m).name.lower().startswith("cobblemon-fabric")]
    dps = sorted(glob.glob(glob.escape(str(inst / "datapacks")) + "/*.zip"), key=str.lower)
    extra = sorted(glob.glob(glob.escape(str(inst / "datapacks" / "extra")) + "/*.zip"), key=str.lower)
    return cob + [m for m in mods if m not in cob] + dps + extra


def _alts(spec):
    """Ingrediente -> lista de alternativas ('ns:id' ou '#tag')."""
    if spec is None:
        return []
    if isinstance(spec, list):
        return [a for s in spec for a in _alts(s)]
    if isinstance(spec, str):
        return [spec]
    if "item" in spec:
        return [spec["item"]]
    if "tag" in spec:
        return ["#" + spec["tag"]]
    return []


def _recipe(r):
    """Receita -> {'type', 'grid' (3x? de listas de alternativas) ou None, 'ing': [{'alts', 'n'}], 'count'}"""
    t = str(r.get("type", "")).replace("minecraft:", "")
    res = r.get("result")
    res_id = (res.get("id") or res.get("item")) if isinstance(res, dict) else res
    if isinstance(res_id, list):
        res_id = res_id[0] if res_id else None
    if not isinstance(res_id, str) or not res_id:   # receitas com resultado fora do padrão são ignoradas
        return None
    count = res.get("count", 1) if isinstance(res, dict) else 1
    out = {"type": t, "count": count, "grid": None, "ing": []}
    if r.get("pattern") and r.get("key"):
        key = {k: _alts(v) for k, v in r["key"].items()}
        counts = {}
        for row in r["pattern"]:
            for ch in row:
                if ch in key:
                    counts[ch] = counts.get(ch, 0) + 1
        out["grid"] = [[key.get(ch) or None for ch in row] for row in r["pattern"]]
        out["ing"] = [{"alts": key[c], "n": n} for c, n in counts.items()]
    elif r.get("ingredients"):
        agg = {}
        for v in r["ingredients"]:
            a = _alts(v)
            k = "|".join(a)
            agg.setdefault(k, {"alts": a, "n": 0})["n"] += 1
        out["ing"] = list(agg.values())
    elif r.get("ingredient"):
        out["ing"] = [{"alts": _alts(r["ingredient"]), "n": 1}]
    else:
        return None
    out["resId"] = res_id
    return out


def _loot_entries(o):
    if isinstance(o, dict):
        t = str(o.get("type", "")).replace("minecraft:", "")
        if t == "item" and o.get("name"):
            yield ("item", o["name"])
        if t == "loot_table":
            v = o.get("value") or o.get("name")
            if isinstance(v, str):
                yield ("table", v)
        for v in o.values():
            yield from _loot_entries(v)
    elif isinstance(o, list):
        for v in o:
            yield from _loot_entries(v)


def build(inst, item_ids, spawnable=(), max_depth=2):
    """Devolve {item_id: {craft, usedIn, drops, chests, shop}} para item_ids e para os ingredientes (até max_depth)."""
    inst = Path(inst)
    recipes, loot, species, additions = {}, {}, {}, []
    for lay in _layers(inst):
        try:
            z = zipfile.ZipFile(lay)
        except Exception:
            continue
        for n in z.namelist():
            if not n.endswith(".json") or not n.startswith("data/"):
                continue
            m = re.match(r"data/([^/]+)/(recipes?|loot_tables?|species|species_additions)/(.+)\.json$", n)
            if m and m[2] == "species_additions":
                try:
                    additions.append(json.loads(z.read(n)))
                except Exception:
                    pass
                continue
            if not m:
                continue
            try:
                d = json.loads(z.read(n))
            except Exception:
                continue
            key = f"{m[1]}:{m[3]}"
            if m[2].startswith("recipe"):
                recipes[key] = d
            elif m[2].startswith("loot"):
                loot[key] = d
            else:
                if d.get("drops"):
                    species[m[3].split("/")[-1]] = d["drops"]
                else:
                    species.pop(m[3].split("/")[-1], None) if "drops" in d else None

    # species_additions (Cobbleverse e mods) substituem os drops de algumas espécies
    for a in additions:
        if "drops" in a and a.get("target"):
            species[str(a["target"]).split(":")[-1]] = a["drops"]

    # ---- receitas ----
    by_result, used_in = defaultdict(list), defaultdict(set)
    for rk, r in recipes.items():
        rec = _recipe(r)
        if not rec:
            continue
        by_result[rec["resId"]].append(rec)
        for ing in rec["ing"]:
            for a in ing["alts"]:
                if not a.startswith("#"):
                    used_in[a].add(rec["resId"])

    # ---- loot: item -> tabelas; tabela -> pais (raízes) ----
    direct, children = defaultdict(set), defaultdict(set)
    for k, d in loot.items():
        for kind, v in _loot_entries(d):
            if kind == "item":
                direct[v].add(k)
            else:
                children[k].add(v)
    parents = defaultdict(set)
    for p, cs in children.items():
        for c in cs:
            parents[c].add(p)

    def roots(t, seen=None, depth=0):
        seen = seen if seen is not None else set()
        if t in seen or depth > 6:
            return set()
        seen.add(t)
        ps = parents.get(t)
        if not ps:
            return {t}
        out = set()
        for p in ps:
            out |= roots(p, seen, depth + 1)
        return out or {t}

    # ---- drops de Pokémon ----
    drops = defaultdict(list)
    for sid, dr in species.items():
        for e in (dr.get("entries") or []):
            if isinstance(e, dict) and e.get("item"):
                drops[e["item"]].append({"sp": sid, "pct": e.get("percentage", 100.0), "qty": e.get("quantityRange"),
                                         "spawns": sid in spawnable})

    # ---- lojas do CobbleDollars ----
    shops = defaultdict(list)
    cfg = inst / "config" / "cobbledollars"
    try:
        sh = json.loads((cfg / "default_shop.json").read_text(encoding="utf-8"))
        for cat in sh.get("defaultShop", []):
            for name, items in cat.items():
                for it in items:
                    shops[it["item"]].append({"kind": "shop", "cat": name, "price": it.get("price")})
    except Exception:
        pass
    try:
        bk = json.loads((cfg / "bank.json").read_text(encoding="utf-8"))
        for it in bk.get("bank", []):
            shops[it["item"]].append({"kind": "bank", "price": it.get("price")})
    except Exception:
        pass

    def chests_for(item):
        rs, rar = set(), set()
        for t in sorted(direct.get(item, [])):
            if t.startswith("rctmod:generic/"):
                rar.add(t.split("/")[1])   # rctmod:generic/<raridade>/battle
                continue
            for r in roots(t):
                if not r.startswith("rctmod:"):
                    rs.add(r)
        return group_chests(sorted(rs), rar)

    result, todo, depth = {}, {i: 0 for i in item_ids}, 0
    while todo:
        item, d = todo.popitem()
        if item in result or item.startswith("minecraft:") or item.startswith("#"):
            continue
        crafts = by_result.get(item, [])
        result[item] = {
            "craft": crafts,
            # só uma amostra (a lista de gemas, por exemplo, passa de 180 itens); usedInN guarda o total
            "usedIn": sorted(used_in.get(item, []), key=lambda x: (x.startswith("minecraft:"), x))[:12],
            "usedInN": len(used_in.get(item, [])),
            "drops": sorted(drops.get(item, []), key=lambda x: (-x["pct"], x["sp"])),
            "chests": chests_for(item),
            "shop": shops.get(item, []),
        }
        if d < max_depth:
            for rec in crafts:
                for ing in rec["ing"]:
                    for a in ing["alts"]:
                        if not a.startswith("#") and not a.startswith("minecraft:") and a not in result:
                            todo.setdefault(a, d + 1)
    for v in result.values():
        for rec in v["craft"]:
            rec.pop("resId", None)
    return result
