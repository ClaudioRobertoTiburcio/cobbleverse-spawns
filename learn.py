"""Golpes que cada Pokémon aprende e como ele evolui, a partir dos arquivos de espécie do Cobblemon.

- Golpes: lista "moves" da espécie ("16:razorleaf", "tm:...", "egg:...", "tutor:...", "legacy:...", "special:...").
  Tipo, categoria, poder e precisão vêm da tabela pública do Pokémon Showdown (motor de batalha que o Cobblemon usa).
  Gera site/learnsets.js, carregado só quando a ficha de um Pokémon é aberta.
- Evoluções: lista "evolutions" da espécie, descrita em português (nível, pedra, troca, amizade, horário...).
"""
import json, re, urllib.request

SHOWDOWN_MOVES = "https://play.pokemonshowdown.com/data/moves.json"
STAT_PT = {"hp": "PV", "attack": "Ataque", "defence": "Defesa", "special_attack": "Ataque Especial",
           "special_defence": "Defesa Especial", "speed": "Velocidade"}
TIME_PT = {"day": "de dia", "night": "de noite", "dusk": "ao entardecer", "dawn": "ao amanhecer", "noon": "ao meio-dia",
           "midnight": "à meia-noite", "morning": "de manhã", "afternoon": "à tarde", "evening": "à noitinha"}
MOON_PT = {"FULL_MOON": "lua cheia", "NEW_MOON": "lua nova"}


REGION_PT = {"alola": "Alola", "kanto": "Kanto", "hisui": "Hisui", "kalos": "Kalos", "galar": "Galar", "paldea": "Paldea",
             "johto": "Johto", "hoenn": "Hoenn", "sinnoh": "Sinnoh", "unova": "Unova"}


def _pretty(s):
    return re.sub(r"\s+", " ", str(s).split(":")[-1].split("/")[-1].replace("_", " ")).strip()


def biome_txt(cond):
    """Condição de bioma da evolução -> 'em biomas de Alola', 'na Superfície (Overworld)'..."""
    if not cond:
        return None
    c = str(cond)
    m = re.search(r"regional/\w+?_([a-z]+?)biome$", c)
    if m:   # formas regionais: o Cobblemon agrupa biomas "do estilo" de cada região
        return f"em biomas do estilo de {REGION_PT.get(m[1], m[1].title())}"
    from extras import TAGS_PT
    path = c.lstrip("#").split(":")[-1]
    return "em " + (TAGS_PT.get(path) or _pretty(path))


def evolution_text(e, lang, mc):
    """Uma evolução do Cobblemon -> texto curto em pt ('Nível 16', 'Usar Pedra do Trovão', 'Troca segurando ...')."""
    item = lambda iid: (lang.get("item." + str(iid).replace(":", ".")) or mc.get("item." + str(iid).replace(":", "."))
                        or _pretty(iid).title())
    move = lambda m: lang.get(f"cobblemon.move.{m}") or _pretty(m).title()
    tname = lambda t: lang.get(f"cobblemon.type.{t}") or t

    def req(r):
        v = r.get("variant")
        if v == "level":
            lo, hi = r.get("minLevel"), r.get("maxLevel")
            return f"nível {lo}" + (f" a {hi}" if hi else "") if lo else (f"até o nível {hi}" if hi else "nível")
        if v == "friendship":
            return f"com amizade alta ({r.get('amount')})"
        if v == "time_range":
            return TIME_PT.get(str(r.get("range")), f"no horário {r.get('range')}")
        if v == "held_item":
            return f"segurando {item(r.get('itemCondition'))}"
        if v == "biome":
            return biome_txt(r.get("biomeCondition") or r.get("biome"))
        if v == "negate":
            inner = req(r.get("inner") or {})
            return f"não {inner}" if inner else None
        if v == "properties":
            t = str(r.get("target", ""))
            m = re.search(r"gimmighoul_coins=(\d+)", t)
            if m:
                return f"com {m[1]} Moedas de Gimmighoul"
            m = re.search(r"nature=(\w+)", t)
            if m:
                return "com natureza " + (lang.get(f"cobblemon.nature.{m[1]}") or m[1])
            m = re.search(r"nickname=(\S+)", t)
            if m:
                return f"com o apelido {m[1]}"
            if "cocoon_species=" in t:
                return "conforme sorteio do próprio Pokémon"
            if t in ("gender=male", "gender=female"):
                return "se for macho" if t.endswith("male") and not t.endswith("female") else "se for fêmea"
            kv = re.findall(r"(\w+)=(\S+)", t)
            return ("com " + ", ".join(f"{_pretty(k)} {v}" for k, v in kv)) if kv else f"com {t}"
        if v == "has_move":
            return f"conhecendo {move(r.get('move'))}"
        if v == "has_move_type":
            return f"conhecendo um golpe do tipo {tname(r.get('type'))}"
        if v == "use_move":
            return f"depois de usar {move(r.get('move'))} {r.get('amount')} vezes"
        if v == "stat_compare":
            return f"com {STAT_PT.get(r.get('highStat'), r.get('highStat'))} maior que {STAT_PT.get(r.get('lowStat'), r.get('lowStat'))}"
        if v == "stat_equal":
            return f"com {STAT_PT.get(r.get('statOne'))} igual a {STAT_PT.get(r.get('statTwo'))}"
        if v == "moon_phase":
            return f"com {MOON_PT.get(r.get('moonPhase'), r.get('moonPhase'))}"
        if v == "party_member":
            t = str(r.get("target", ""))
            m = re.match(r"type=(\w+)", t, re.I)
            if m:
                return f"com um Pokémon do tipo {tname(m[1].lower())} no time"
            return f"com {_pretty(t).title()} no time"
        if v == "defeat":
            return f"depois de derrotar {r.get('amount')}× {_pretty(str(r.get('target')).split()[0]).title()}"
        if v == "weather":
            return "com chuva" if r.get("isRaining") else ("com tempestade" if r.get("isThundering") else "com o clima certo")
        if v == "structure":
            return f"perto de {_pretty(r.get('structureCondition'))}"
        if v == "advancement":
            return "depois de uma conquista específica"
        if v == "blocks_traveled":
            return f"depois de andar {r.get('amount')} blocos"
        if v == "property_range":
            return None   # detalhes internos de forma (ex.: variações do Gimmighoul); não ajudam o jogador
        return v

    reqs = [x for x in (req(r) for r in (e.get("requirements") or [])) if x]
    lvl = next((x for x in reqs if x.startswith("nível")), None)
    rest = [x for x in reqs if x is not lvl]
    variant = e.get("variant")
    if variant == "item_interact":
        head = f"Usar {item(e.get('requiredContext'))}"
    elif variant == "trade":
        head = "Troca" + (f" com {_pretty(e.get('requiredContext')).title()}" if e.get("requiredContext") else "")
    else:
        head = lvl[0].upper() + lvl[1:] if lvl else "Ao subir de nível"
    return head + (", " + ", ".join(rest) if rest else "")


def evolutions(raw_species, sp_out, lang, mc):
    """Adiciona sp_out[id]['evo'] = [{'to': id, 'form': 'hisuian'?, 'how': texto}]."""
    for key, d in raw_species.items():
        sid = key.split(":")[1]
        if sid not in sp_out:
            continue
        out = []
        for e in d.get("evolutions") or []:
            parts = str(e.get("result", "")).split()
            if not parts:
                continue
            to = parts[0].lower()
            form = " ".join(p for p in parts[1:] if "=" not in p) or None
            how = evolution_text(e, lang, mc)
            if any(x["to"] == to and x["form"] == form and x["how"] == how for x in out):
                continue   # variações que só diferem em detalhes internos viram uma linha só
            out.append({"to": to, "form": form, "how": how})
        # várias linhas que só mudam a natureza (ex.: Toxel) viram uma: "com natureza A, B ou C"
        grouped, order = {}, []
        for x in out:
            m = re.search(r", com natureza ([^,]+)", x["how"])
            k = (x["to"], x["form"], re.sub(r", com natureza [^,]+", "", x["how"]) if m else x["how"])
            if k not in grouped:
                grouped[k] = dict(x, natures=[]); order.append(k)
            if m:
                grouped[k]["natures"].append(m[1])
        out = []
        for k in order:
            g = grouped.pop(k)
            nat = g.pop("natures")
            if len(nat) >= 20:   # praticamente qualquer natureza: o que muda é a forma
                g["how"] = k[2] + " (a forma depende da natureza)"
            elif nat:
                g["how"] = k[2] + ", com natureza " + (", ".join(nat[:-1]) + " ou " + nat[-1] if len(nat) > 1 else nat[0])
            out.append(g)
        if out:
            sp_out[sid]["evo"] = out


def fetch_showdown_moves():
    try:
        req = urllib.request.Request(SHOWDOWN_MOVES, headers={"User-Agent": "Mozilla/5.0 (cobbleverse-spawns build script)"})
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except Exception as e:
        print("Tabela de golpes do Showdown indisponível:", e)
        return {}


def learnsets(raw_species, sp_out, lang):
    """-> {'moves': [[id, pt, en, tipo, cat, poder, precisão]], 'sp': {id: {'l': [[nível, i]], 't': [i], 'e': [i], 'u': [i], 'o': [i]}}}"""
    sd = fetch_showdown_moves()
    table, index = [], {}

    def idx(m):
        if m not in index:
            info = sd.get(m, {})
            cat = {"Physical": "F", "Special": "E", "Status": "S"}.get(info.get("category"), "")
            acc = info.get("accuracy")
            table.append([m, lang.get(f"cobblemon.move.{m}") or info.get("name") or m, info.get("name") or m,
                          (info.get("type") or "").lower(), cat, info.get("basePower") or 0, 0 if acc is True else (acc or 0)])
            index[m] = len(table) - 1
        return index[m]

    out = {}
    for key, d in raw_species.items():
        sid = key.split(":")[1]
        if sid not in sp_out or not d.get("moves"):
            continue
        e = {"l": [], "t": [], "e": [], "u": [], "o": []}
        seen = set()
        for mv in d["moves"]:
            src, _, m = str(mv).partition(":")
            if not m or (src, m) in seen:
                continue
            seen.add((src, m))
            if src.isdigit():
                e["l"].append([int(src), idx(m)])
            else:
                e[{"tm": "t", "egg": "e", "tutor": "u"}.get(src, "o")].append(idx(m))
        e["l"].sort()
        for k in ("t", "e", "u", "o"):   # golpes de TM/ovo/tutor em ordem alfabética do nome em pt
            e[k] = sorted(set(e[k]), key=lambda i: table[i][1].lower())
        out[sid] = {k: v for k, v in e.items() if v}
    return {"moves": table, "sp": out}
