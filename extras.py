"""Traduções (pt-BR) e sets do Smogon. Chamado pelo build.py."""
import json, re, urllib.request, zipfile
from pathlib import Path

# ---- nomes manuais (grupos de bioma não existem em nenhum arquivo de idioma) ----
TAGS_PT = {
    "has_block/mud": "Perto de lama", "is_arid": "Árido", "is_badlands": "Terras áridas (mesa)",
    "is_bamboo": "Bambuzal", "is_beach": "Praia", "is_cave": "Caverna", "is_cherry_blossom": "Cerejeiras",
    "is_coast": "Costa", "is_cold": "Frio", "is_cold_ocean": "Oceano frio", "is_crimson": "Floresta carmesim",
    "is_deep_dark": "Cavernas profundas (Deep Dark)", "is_deep_ocean": "Oceano profundo", "is_desert": "Deserto",
    "is_dripstone": "Cavernas de espeleotema", "is_end": "O End", "is_floral": "Florido", "is_forest": "Floresta",
    "is_freezing": "Congelante", "is_freshwater": "Água doce", "is_frozen_ocean": "Oceano congelado",
    "is_glacial": "Glacial", "is_grassland": "Campo", "is_highlands": "Terras altas", "is_hills": "Colinas",
    "is_island": "Ilha", "is_jungle": "Selva", "is_lukewarm_ocean": "Oceano morno", "is_lush": "Cavernas exuberantes",
    "is_magical": "Mágico", "is_mountain": "Montanha", "is_mushroom": "Cogumelos", "is_nether": "Nether",
    "is_ocean": "Oceano", "is_overworld": "Superfície (Overworld)", "is_peak": "Picos", "is_plains": "Planície",
    "is_plateau": "Planalto", "is_river": "Rio", "is_sandy": "Arenoso", "is_savanna": "Savana",
    "is_shrubland": "Arbustos", "is_sky": "Céu", "is_snowy": "Nevado", "is_snowy_forest": "Floresta nevada",
    "is_snowy_taiga": "Taiga nevada", "is_spooky": "Assombrado", "is_swamp": "Pântano", "is_taiga": "Taiga",
    "is_temperate": "Temperado", "is_temperate_ocean": "Oceano temperado", "is_thermal": "Termal",
    "is_tropical_island": "Ilha tropical", "is_tundra": "Tundra", "is_volcanic": "Vulcânico",
    "is_warm_ocean": "Oceano quente",
    "nether/is_basalt": "Nether: deltas de basalto", "nether/is_crimson": "Nether: floresta carmesim",
    "nether/is_desert": "Nether: deserto", "nether/is_fungus": "Nether: fungos", "nether/is_mountain": "Nether: montanha",
    "nether/is_soul_fire": "Nether: fogo da alma", "nether/is_soul_sand": "Nether: areia da alma",
    "nether/is_warped": "Nether: floresta distorcida", "nether/is_wasteland": "Nether: terra devastada",
    "is_aether": "Aether",
}
CUSTOM_PT = {
    "data_monitor": "Monitor de dados", "articuno_tower": "Torre do Articuno", "bell_tower": "Torre do Sino",
    "breeding": "Área de criação", "crown_cemetery": "Cemitério da Coroa", "crown_spire": "Pináculo da Coroa",
    "deoxys_meteorite": "Meteorito do Deoxys", "distortion_world": "Mundo da Distorção", "end_podium": "Pódio do End",
    "eternatus_cocoon": "Casulo do Eternatus", "firescourge_shrine": "Santuário Firescourge",
    "flower_paradise": "Paraíso das Flores", "fullmoon_island": "Ilha da Lua Cheia",
    "grasswither_shrine": "Santuário Grasswither", "groudon_volcano": "Vulcão do Groudon",
    "groundblight_shrine": "Santuário Groundblight", "icerend_shrine": "Santuário Icerend",
    "ilex_shrine": "Santuário de Ilex", "kyogre_dome": "Domo do Kyogre", "lake_acuity": "Lago Acuity",
    "lake_valor": "Lago Valor", "lake_verity": "Lago Verity", "moltres_tower": "Torre do Moltres",
    "newmoon_island": "Ilha da Lua Nova", "only_one": "Local \"Only One\"", "origin_temple": "Templo da Origem",
    "regice_temple": "Templo do Regice", "regirock_temple": "Templo do Regirock",
    "registeel_temple": "Templo do Registeel", "resurrection_machine_mewtwo": "Máquina de ressurreição (Mewtwo)",
    "resurrection_machine_typenull": "Máquina de ressurreição (Type: Null)", "secret_garden": "Jardim Secreto",
    "sky_pillar": "Pilar do Céu", "snowpoint_temple": "Templo de Snowpoint", "spear_pillar": "Pilar Lança",
    "split_decision_temple": "Templo da Decisão Dividida", "stark_mountain": "Monte Stark",
    "temple_of_sinnoh": "Templo de Sinnoh", "temple_of_the_sea": "Templo do Mar", "whirl_island": "Ilhas Redemoinho",
    "wish_cave": "Caverna do Desejo", "zapdos_tower": "Torre do Zapdos",
}
STRUCT_PT = {
    "ruin": "Ruínas", "ruins/arch": "Arcos de ruínas", "shipwreck_cove": "Enseada de naufrágio",
    "ocean_ruin": "Ruínas oceânicas", "shipwreck": "Naufrágio", "village": "Vila",
    "village/witch_hut": "Cabana de bruxa", "village/dark_mid": "Vila sombria", "village/dark_small": "Vila sombria",
    "village/fighting_large": "Vila de lutadores", "village/fighting_mid": "Vila de lutadores",
    "village/fighting_small": "Vila de lutadores", "village/default_large": "Vila Pokémon",
    "village/default_mid": "Vila Pokémon", "village/default_small": "Vila Pokémon",
    "ruins/luna_henge_ruins": "Ruínas Luna Henge", "ruins/sol_henge_ruins": "Ruínas Sol Henge",
    "ruins/stonjourner_henge_ruins": "Ruínas Stonjourner Henge",
    "shipwreck_coves/lush_shipwreck_cove": "Enseada de naufrágio exuberante",
    "shipwreck_coves/submerged_shipwreck_cove": "Enseada de naufrágio submersa",
    "burned_tower": "Torre Queimada", "crown_cemetery": "Cemitério da Coroa", "crown_spire": "Pináculo da Coroa",
    "dawn_tower": "Torre do Amanhecer", "dusk_tower": "Torre do Anoitecer", "dyna_tree": "Árvore Dyna",
    "bastion_remnant": "Bastião", "desert_well": "Poço do deserto", "end_city": "Cidade do End",
    "fortress": "Fortaleza do Nether", "igloo": "Iglu", "mansion": "Mansão da floresta", "monument": "Monumento oceânico",
    "nether_fossil": "Fóssil do Nether", "ocean_monument": "Monumento oceânico", "pillager_outpost": "Posto de saqueadores",
    "swamp_hut": "Cabana do pântano", "trial_chambers": "Câmaras de provação",
}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def mc_lang(inst, mc_version):
    """Lê o pt_br.json do Minecraft a partir dos assets do launcher (CurseForge)."""
    # CurseForge: .../minecraft/Instances/<instância> e .../minecraft/Install
    roots = [inst.parents[1] / "Install", inst.parents[0] / "Install"]
    for base in roots:
        try:
            vj = json.loads((base / "versions" / mc_version / f"{mc_version}.json").read_text(encoding="utf-8"))
            idx = json.loads((base / "assets" / "indexes" / f"{vj['assetIndex']['id']}.json").read_text(encoding="utf-8"))
            h = idx["objects"]["minecraft/lang/pt_br.json"]["hash"]
            return json.loads((base / "assets" / "objects" / h[:2] / h).read_text(encoding="utf-8"))
        except Exception:
            continue
    return {}


def cobblemon_lang(jar):
    try:
        return json.loads(zipfile.ZipFile(jar).read("assets/cobblemon/lang/pt_br.json"))
    except Exception:
        return {}


def prettify(s):
    return re.sub(r"\s+", " ", s.replace("_", " ").replace("/", " ")).strip()


def biome_names(ids, mc):
    """id (com ou sem #) -> {pt, en}"""
    out = {}
    for b in ids:
        tag = b.startswith("#")
        raw = b[1:] if tag else b
        ns, _, path = raw.partition(":")
        en = prettify(re.sub(r"^is_", "", path.split("/")[-1])) if not path.startswith("nether/") else "nether " + prettify(re.sub(r"^is_", "", path.split("/")[-1]))
        pt = None
        if path.startswith("custom_spawn/"):
            key = path.split("/", 1)[1]
            pt, en = CUSTOM_PT.get(key), prettify(key)
        elif tag or path.startswith("is_"):
            pt = TAGS_PT.get(path) or TAGS_PT.get(ns + ":" + path)
        else:
            pt = mc.get(f"biome.{ns}.{path}")
        out[b] = {"pt": pt or en, "en": en}
    return out


def struct_name(s):
    raw = s.lstrip("#")
    path = raw.split(":", 1)[-1]
    return {"pt": STRUCT_PT.get(path, prettify(path)), "en": prettify(path)}


SMOGON_ORDER = ["ou", "ubers", "uu", "ru", "nu", "pu", "zu", "lc", "nationaldex", "monotype", "doubles", "vgc2024",
                "nationaldexubers", "uubl", "ubersuu", "zubl", "ru", "nubl"]


def flat(x):
    if isinstance(x, list):
        return " / ".join(flat(i) for i in x)
    return str(x)


def smogon_sets(species_ids):
    try:
        with urllib.request.urlopen("https://pkmn.github.io/smogon/data/sets/gen9.json", timeout=60) as r:
            raw = json.load(r)
    except Exception as e:
        print("Smogon indisponível:", e)
        return {}
    out = {}
    for name, fmts in raw.items():
        sid = norm(name)
        base = norm(name.split("-")[0]) if "-" in name else sid
        target = sid if sid in species_ids else (base if base in species_ids else None)
        if not target:
            continue
        fmt = next((f for f in SMOGON_ORDER if f in fmts), next(iter(fmts)))
        for sname, s in list(fmts[fmt].items())[:3]:
            out.setdefault(target, []).append({
                "fmt": fmt, "form": name if target != sid or "-" in name else "", "name": sname,
                "moves": [flat(m) for m in s.get("moves", [])], "ability": flat(s.get("ability", "")),
                "item": flat(s.get("item", "")), "nature": flat(s.get("nature", "")),
                "evs": s.get("evs", {}), "tera": flat(s.get("teratypes", "")),
            })
    return {k: v[:4] for k, v in out.items()}


def game_names(sets, lang):
    """Traduções de golpes, itens e habilidades usados nos sets."""
    moves, items, abil = {}, {}, {}
    md, idesc, ad = {}, {}, {}
    for lst in sets.values():
        for s in lst:
            for m in s["moves"]:
                for part in m.split(" / "):
                    k = "cobblemon.move." + norm(part)
                    if k in lang:
                        moves[part] = lang[k]
                        if k + ".desc" in lang: md[part] = lang[k + ".desc"]
            for part in s["item"].split(" / "):
                k = "item.cobblemon." + re.sub(r"[^a-z0-9]+", "_", part.lower()).strip("_")
                if k in lang:
                    items[part] = lang[k]
                    if k + ".tooltip" in lang: idesc[part] = lang[k + ".tooltip"]
            for part in s["ability"].split(" / "):
                k = "cobblemon.ability." + norm(part)
                if k in lang:
                    abil[part] = lang[k]
                    if k + ".desc" in lang: ad[part] = lang[k + ".desc"]
    return {"moves": moves, "items": items, "abilities": abil,
            "movesDesc": md, "itemsDesc": idesc, "abilitiesDesc": ad}
