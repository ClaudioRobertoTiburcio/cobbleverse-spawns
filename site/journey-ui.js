// Aba "Jornada": linha do tempo de ginásios, Elite 4 e campeão de cada região, com checklist salvo no navegador.
// Usa os globais de app.js (S, COL, esc, both, T, tchip, img, tPt) e os dados de journey.js (window.JOURNEY).
(function () {
  const J = window.JOURNEY;
  const KEY = 'journey.v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = p => localStorage.setItem(KEY, JSON.stringify(p));
  let prog = load();
  let region = localStorage.getItem('journey.region') || 'kanto';
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  let reveal = jget('journey.reveal', {});             // times já revelados (aviso de spoiler)
  const opened = new Set(jget('journey.open', []));    // cartões abertos pelo usuário

  // tabela de tipos: atacante -> {2: super efetivo, 5: pouco efetivo, 0: sem efeito}
  const CH = {
    normal: {5: ['rock', 'steel'], 0: ['ghost']}, fire: {2: ['grass', 'ice', 'bug', 'steel'], 5: ['fire', 'water', 'rock', 'dragon']},
    water: {2: ['fire', 'ground', 'rock'], 5: ['water', 'grass', 'dragon']}, electric: {2: ['water', 'flying'], 5: ['electric', 'grass', 'dragon'], 0: ['ground']},
    grass: {2: ['water', 'ground', 'rock'], 5: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel']}, ice: {2: ['grass', 'ground', 'flying', 'dragon'], 5: ['fire', 'water', 'ice', 'steel']},
    fighting: {2: ['normal', 'ice', 'rock', 'dark', 'steel'], 5: ['poison', 'flying', 'psychic', 'bug', 'fairy'], 0: ['ghost']}, poison: {2: ['grass', 'fairy'], 5: ['poison', 'ground', 'rock', 'ghost'], 0: ['steel']},
    ground: {2: ['fire', 'electric', 'poison', 'rock', 'steel'], 5: ['grass', 'bug'], 0: ['flying']}, flying: {2: ['grass', 'fighting', 'bug'], 5: ['electric', 'rock', 'steel']},
    psychic: {2: ['fighting', 'poison'], 5: ['psychic', 'steel'], 0: ['dark']}, bug: {2: ['grass', 'psychic', 'dark'], 5: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy']},
    rock: {2: ['fire', 'ice', 'flying', 'bug'], 5: ['fighting', 'ground', 'steel']}, ghost: {2: ['psychic', 'ghost'], 5: ['dark'], 0: ['normal']},
    dragon: {2: ['dragon'], 5: ['steel'], 0: ['fairy']}, dark: {2: ['psychic', 'ghost'], 5: ['fighting', 'dark', 'fairy']},
    steel: {2: ['ice', 'rock', 'fairy'], 5: ['fire', 'water', 'electric', 'steel']}, fairy: {2: ['fighting', 'dragon', 'dark'], 5: ['fire', 'poison', 'steel']},
  };
  const mult = (atk, types) => types.reduce((m, t) => { const c = CH[atk]; return m * (c[0] && c[0].includes(t) ? 0 : c[2] && c[2].includes(t) ? 2 : c[5] && c[5].includes(t) ? 0.5 : 1); }, 1);
  const KIND = {gym: 'Ginásio', elite: 'Elite 4', champion: 'Campeão', team: 'Team Galactic'};
  const TAGN = {'minecraft:planks': 'Tábuas (qualquer)', '#minecraft:planks': 'Tábuas (qualquer)'};

  const pretty = s => String(s).replace(/^[^:]+:/, '').replace(/[_/]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  // ícone do item: 1) textura lida do modpack no build (só existe na sua máquina; as texturas não vão para o GitHub);
  // 2) imagem do item na PokéAPI (mesma fonte dos sprites de Pokémon), usada no site publicado; 3) só o texto.
  const POKEAPI_ITEMS = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/';
  // itens do Minecraft: texturas do repositório público PrismarineJS/minecraft-assets (versão 1.21.1), também só por link
  const MC_ASSETS = 'https://raw.githubusercontent.com/PrismarineJS/minecraft-assets/master/data/1.21.1/';
  const API_ALIAS = {charcoal_stick: 'charcoal'};   // nomes diferentes entre o Cobblemon e a PokéAPI
  const MC_ALIAS = {compass: 'items/compass_16', recovery_compass: 'items/recovery_compass_16', planks: 'blocks/oak_planks',
    black_carpet: 'blocks/black_wool', jukebox: 'blocks/jukebox_top', piston: 'blocks/piston_top', quartz_slab: 'blocks/quartz_block_side',
    stone_slab: 'blocks/stone', rose_bush: 'blocks/rose_bush_top', small_dripleaf: 'blocks/small_dripleaf_top',
    stripped_spruce_wood: 'blocks/stripped_spruce_log'};   // itens cujo nome não é o da textura (carpete usa a lã, laje usa o bloco…)
  const apiIcons = id => {   // endereços alternativos, na ordem em que serão tentados
    const [ns, p] = id.replace(/^#/, '').split(':');
    if (ns === 'minecraft') return MC_ALIAS[p] ? [MC_ASSETS + MC_ALIAS[p] + '.png'] : [MC_ASSETS + 'items/' + p + '.png', MC_ASSETS + 'blocks/' + p + '.png'];
    if (ns === 'cobblemon' || ns === 'mega_showdown') return [POKEAPI_ITEMS + (API_ALIAS[p] || p).replace(/_/g, '-') + '.png'];
    return [];   // itens exclusivos do modpack (lumymon etc.) não têm imagem pública
  };
  const ico = (id, cls) => {
    const local = (J.icons || {})[id] || (J.icons || {})[id.replace(/^#/, '')], srcs = [local, ...apiIcons(id)].filter(Boolean);
    if (!srcs.length) return '';
    const first = srcs.shift();
    return `<img class="ico ${cls || ''}" src="${esc(first)}" alt=""${srcs.length ? ` data-fb="${esc(srcs.join('|'))}"` : ''} onerror="var n=(this.dataset.fb||'').split('|').filter(Boolean);if(n.length){this.src=n.shift();this.dataset.fb=n.join('|')}else this.remove()">`;
  };
  const item = id => { const n = J.items[id.replace(/^#/, '')]; return ico(id) + (TAGN[id] || (n ? both(n.pt, n.en) : esc(pretty(id)))); };
  const cell = c => `<div class="rc">${c ? ico(c, 'big') + '<span>' + esc(itemTxt(c)) + '</span>' : ''}</div>`;
  const itemTxt = id => (TAGN[id] || ((J.items[id.replace(/^#/, '')] || {}).pt) || pretty(id));
  const leader = s => {
    const d = J.text[s.desc_key] || '';
    return d.replace(/^Defeat\s+(the\s+)?(Gym\s+)?(Leader|Elite Four Member|Elite Four|Champion|Commander|Boss|Team Galactic (Commander|Boss))?\s*/i, '') || pretty(s.trainer);
  };
  const badgeName = s => J.text[s.title_key] || '';
  const members = s => s.team.map(p => ({p, sp: S[p.species]})).filter(x => x.sp);
  const domType = s => {
    const c = {}; members(s).forEach(x => x.sp.types.forEach(t => c[t] = (c[t] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  };
  const stepType = s => (s.map && COL[s.map.deco]) ? s.map.deco : domType(s);
  const key = (r, s) => r.id + ':' + s.slug;

  // ---------- itens: como conseguir (receita, drop de Pokémon, baús, loja) ----------
  const SRC = J.itemSrc || {};
  const itemHref = id => H('item', id.replace(':', '__'));
  const itemFromUrl = s => String(s || '').replace('__', ':');
  const tagName = t => (J.tagNames || {})[t.replace(/^#/, '')] || pretty(t);
  const nm = id => id.startsWith('#') ? tagName(id) : ((J.items[id] || {}).pt || pretty(id));
  const nmBoth = id => id.startsWith('#') ? esc(tagName(id)) : (J.items[id] ? both(J.items[id].pt, J.items[id].en) : esc(pretty(id)));
  const hasSrc = id => !!SRC[id];
  // selos: o que dá para fazer com o item (🔨 fazer, 🎁 cai de Pokémon, 📦 baús, 🛒 loja)
  const srcFlags = id => { const s = SRC[id]; if (!s) return []; const f = [];
    if (s.craft.length) f.push(['🔨', 'Dá para fazer (receita)']);
    if (s.drops.length) f.push(['🎁', 'Cai de Pokémon derrotados']);
    if (s.chests.length) f.push(['📦', 'Aparece em baús, estruturas ou recompensas']);
    if (s.shop.some(x => x.kind === 'shop')) f.push(['🛒', 'À venda na loja']);
    return f; };
  const srcBadges = id => { const f = srcFlags(id); return f.length ? `<span class="srcb">${f.map(([e, t]) => `<span title="${esc(t)}">${e}</span>`).join('')}</span>` : ''; };
  // item clicável dentro do cartão do time (que já é um link para o Pokémon, então não pode ser outro <a>)
  const itemChip = id => `<span class="ilink" data-item="${esc(id)}" role="link" tabindex="0" title="Ver como conseguir">${item(id)}</span> ${srcBadges(id)}`;
  const openItem = el => { scrollMap[location.hash] = scrollY; delete scrollMap[itemHref(el.dataset.item)]; location.hash = itemHref(el.dataset.item); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-item]'); if (t) { e.preventDefault(); e.stopPropagation(); openItem(t); } }, true);
  document.addEventListener('keydown', e => { const t = e.target.closest && e.target.closest('[data-item]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openItem(t); } });
  // item como link de verdade (fora do cartão do time, onde já existe um link para o Pokémon)
  const itemLink = id => hasSrc(id.replace(/^#/, '')) && !id.startsWith('#') ? `<a class="ilinkp" href="${itemHref(id)}">${item(id)}</a>` : item(id);
  const capTip = s => `Level cap: enquanto este for o seu próximo desafio, seus Pokémon não ganham XP acima do nível ${s.cap}. É o nível do Pokémon mais forte dele (${s.maxLevel}) + ${(J.levelCap || {}).relative}.`;
  window.itemTitle = sid => { const id = itemFromUrl(sid); return (J.items[id] || {}).pt || pretty(id); };

  function recipeGrid(rec) {
    if (!rec || !rec.grid) return `<ul class="jlist">${(rec ? rec.ing : []).map(i => `<li>${i.n}× ${itemLink(i.id)}</li>`).join('')}</ul>`;
    const cells = rec.grid.flat();
    return `<div class="rgrid">${cells.map(cell).join('')}</div>
      <div class="mut jsmall">${rec.ing.map(i => `${i.n}× ${itemLink(i.id)}`).join(' · ')}</div>`;
  }
  const blankMap = () => `<div class="rgrid">${['minecraft:paper', 'minecraft:paper', 'minecraft:paper', 'minecraft:paper', 'minecraft:compass', 'minecraft:paper', 'minecraft:paper', 'minecraft:paper', 'minecraft:paper'].map(cell).join('')}</div>`;

  function counters(s) {
    const mem = members(s); if (!mem.length) return '';
    const sc = Object.keys(CH).map(a => {
      let good = 0, bad = 0;
      mem.forEach(x => { const m = mult(a, x.sp.types); if (m >= 2) good++; else if (m < 1) bad++; });
      return {a, good, bad, score: good - bad};
    }).filter(x => x.good > 0).sort((x, y) => y.score - x.score || y.good - x.good).slice(0, 4);
    return `<div class="jcount"><b>Golpes que ajudam:</b> ${sc.map(x => `${tchip(x.a)}<span class="mut jsmall">${x.good}/${mem.length}${x.bad ? ' · ' + x.bad + ' resistem' : ''}</span>`).join(' ')}
      <div class="mut jsmall">Quantos do time sofrem dano dobrado desse tipo. Considera os tipos de cada Pokémon, não os golpes que ele usa.</div></div>`;
  }

  function teamHtml(s) {
    const mv = id => (J.moves && J.moves[id]) || pretty(id);
    return `<div class="jteam">${s.team.map(p => {
      const sp = S[p.species];
      return `${sp ? `<a class="jlink" href="${H('poke', p.species)}">` : ''}<div class="jmon">
        ${sp ? img(sp) : ''}<div><b>${esc(sp ? sp.name : pretty(p.species))}</b> <span class="mut">nv ${esc(p.level)}</span>
        <div>${sp ? sp.types.map(tchip).join('') : ''}</div>
        <div class="jmoves">${(p.moves || []).map(m => `<span class="chip">${esc(mv(m))}</span>`).join('')}</div>
        ${p.item ? `<div class="mut jsmall">Item: ${itemChip(p.itemId || (p.item.includes(':') ? p.item : 'cobblemon:' + p.item))}</div>` : ''}
        ${p.ability ? `<div class="mut jsmall">Habilidade: ${esc((J.abilities && J.abilities[p.ability]) || pretty(p.ability))}</div>` : ''}</div></div>${sp ? '</a>' : ''}`;
    }).join('')}</div>`;
  }

  function howToFind(r, s) {
    if (s.kind !== 'gym' || !s.map) return '';
    const m = s.map;
    const rad = m.radius ? `O mapa procura o ginásio num raio de até ${m.radius} chunks (cerca de ${m.radius * 16} blocos).` : '';
    const first = s.firstMap ? `<div class="note">🗺️ Este é o <b>primeiro ginásio</b> da região. Existe um mapa dele pronto (“${esc((r.firstMap || {}).name || '')}”). <span class="mut">Confirme no jogo se ele já vem no seu kit inicial.</span></div>` : '';
    return `<div class="jhow"><h4>📍 Como achar</h4>${first}
      <ol class="jsteps">
        <li><b>Faça o item-chave:</b> ${itemLink(m.cost)}${m.recipe ? recipeGrid(m.recipe) : ''}</li>
        <li><b>Faça um ${item('minecraft:map')}</b> (mapa vazio). Receita padrão do Minecraft:${blankMap()}</li>
        <li><b>Troque com o cartógrafo${r.table ? ' (perto da ' + item(r.table.id) + ')' : ''}:</b> 1 ${itemLink(m.cost)} + 1 ${item('minecraft:map')} = mapa “${esc(m.name || 'do ginásio')}”.</li>
        <li>Abra o mapa e siga a marca até o ginásio.</li>
      </ol><div class="mut jsmall">${rad}</div></div>`;
  }

  function stepCard(r, s, next) {
    const done = !!prog[key(r, s)];
    const t = stepType(s);
    const bn = badgeName(s);
    return `<div class="jstep${done ? ' done' : ''}${next ? ' next' : ''}" style="--tc:${COL[t] || '#667'}">
      <label class="jchk"><input type="checkbox" data-jk="${esc(key(r, s))}"${done ? ' checked' : ''}><span class="jbox">${done ? '✓' : ''}</span></label>
      <div class="jbody">
        <div class="jhead"><span class="jnum">${s.order}</span>${ico(s.badge, 'big')}<div><b class="jtitle">${esc(leader(s))}</b> ${t ? tchip(t) : ''}
          <div class="mut jsmall">${esc(KIND[s.kind] || '')}${bn ? ' · ' + esc(bn) : ''} · time até nível ${esc(s.maxLevel)}${s.cap ? ` · ${T(`🔒 level cap <b>${esc(s.cap)}</b>`, capTip(s))}` : ''}${next ? ' · <b class="jnextb">PRÓXIMO PASSO</b>' : ''}</div></div></div>
        <details data-jo="${esc(key(r, s))}"${next || opened.has(key(r, s)) ? ' open' : ''}><summary>Ver detalhes</summary>
          ${howToFind(r, s)}
          ${reveal[key(r, s)]
            ? `<div class="jhow"><h4>⚔️ O que esperar</h4>${teamHtml(s)}${counters(s)}
                <button class="ghost jsmall" data-jv="${esc(key(r, s))}">Esconder o time</button></div>`
            : `<div class="jspoil"><b>⚠️ Cuidado, spoiler!</b>
                <p>Quer descobrir contra quais Pokémon você vai lutar neste ginásio?</p>
                <button class="ghost" data-jv="${esc(key(r, s))}">Mostrar o time</button></div>`}
        </details></div></div>`;
  }

  window.vJourney = function () {
    const app = document.getElementById('app');
    const r = J.regions.find(x => x.id === region) || J.regions[0];
    region = r.id;
    const main = r.steps.filter(s => s.track === 'main'), side = r.steps.filter(s => s.track === 'side');
    const doneN = main.filter(s => prog[key(r, s)]).length;
    const nextStep = main.find(s => !prog[key(r, s)]);
    const pct = main.length ? Math.round(doneN / main.length * 100) : 0;
    const tabs = J.regions.map(x => {
      const m = x.steps.filter(s => s.track === 'main'), d = m.filter(s => prog[key(x, s)]).length;
      return `<button class="jtab${x.id === r.id ? ' on' : ''}" data-jr="${x.id}">${esc(x.name)} <small>${d}/${m.length}</small></button>`;
    }).join('');
    const tbl = r.table ? `<div class="jhow"><h4>🧭 Mesa de cartografia de ${esc(r.name)}</h4>
        <p class="mut">Receita da mesa que usa o cartógrafo da região (onde você troca os itens-chave por mapas). <span class="mut">Confirme no jogo como o villager aparece.</span></p>${recipeGrid(r.table.recipe)}</div>` : '';
    app.innerHTML = `<h2>🗺️ Jornada: ginásios, Elite 4 e campeão</h2>
      <p class="lead">Marque o que você já derrotou e veja o <b>próximo passo</b>: onde achar o ginásio, o que fazer para conseguir o mapa e o que esperar da luta. Seu progresso fica salvo neste navegador.</p>
      ${J.levelCap ? `<div class="note">🔒 <b>Level cap:</b> é o nível máximo que seus Pokémon alcançam ganhando XP. Enquanto um treinador for o seu próximo desafio, o seu cap é o <b>nível do Pokémon mais forte dele + ${esc(J.levelCap.relative)}</b>. Ao vencer, o cap sobe para o do próximo. Por exemplo, Brock tem time até o nível 20, então o cap começa em 25; Misty vai até 25, então o cap sobe para 30. Valores lidos da configuração do modpack (<code>rctmod-server.toml</code>); o seu servidor pode ter outros.</div>` : ''}
      <p class="mut jsmall">🎒 Clique em qualquer item para ver como conseguir (fazer, cai de Pokémon, baús, loja), ou veja a aba <a href="${H('items')}">Itens</a>.</p>
      ${r.optional ? `<div class="note">ℹ️ ${esc(r.name)} vem de um pacote <b>opcional</b> do COBBLEVERSE. Se o seu servidor não usa essa região, ignore esta aba.</div>` : ''}
      <div class="jtabs">${tabs}</div>
      <div class="jprog"><div class="jbar"><i style="width:${pct}%"></i></div><span>${doneN} de ${main.length} concluídos${nextStep ? '' : ' 🏆'}</span>
        <button class="ghost" id="jreset">Limpar ${esc(r.name)}</button></div>
      ${tbl}
      <div class="jline">${main.map(s => stepCard(r, s, nextStep && s.slug === nextStep.slug)).join('')}</div>
      ${side.length ? `<h3>Missão paralela</h3><div class="jline">${side.map(s => stepCard(r, s, false)).join('')}</div>` : ''}`;
    app.querySelectorAll('[data-jr]').forEach(b => b.onclick = () => { region = b.dataset.jr; localStorage.setItem('journey.region', region); window.vJourney(); });
    app.querySelectorAll('[data-jk]').forEach(c => c.onchange = () => {
      if (c.checked) prog[c.dataset.jk] = 1; else delete prog[c.dataset.jk];
      save(prog); const y = scrollY; window.vJourney(); scrollTo(0, y);
    });
    app.querySelectorAll('[data-jv]').forEach(b => b.onclick = () => {
      const k = b.dataset.jv; if (reveal[k]) delete reveal[k]; else reveal[k] = 1;
      localStorage.setItem('journey.reveal', JSON.stringify(reveal));
      opened.add(k); localStorage.setItem('journey.open', JSON.stringify([...opened]));
      const y = scrollY; window.vJourney(); scrollTo(0, y);
    });
    app.querySelectorAll('details[data-jo]').forEach(d => d.addEventListener('toggle', () => {
      if (d.open) opened.add(d.dataset.jo); else opened.delete(d.dataset.jo);
      localStorage.setItem('journey.open', JSON.stringify([...opened]));
    }));
    const rs = document.getElementById('jreset');
    if (rs) rs.onclick = () => { if (confirm('Limpar o progresso de ' + r.name + '?')) { Object.keys(prog).filter(k => k.startsWith(r.id + ':')).forEach(k => delete prog[k]); save(prog); window.vJourney(); } };
  };
  // ---------- página de um item ----------
  const alink = (id, inner) => hasSrc(id) ? `<a class="ilinkp" href="${itemHref(id)}">${inner}</a>` : inner;
  const cellAlts = alts => {
    if (!alts || !alts.length) return '<div class="rc"></div>';
    const first = alts[0], more = alts.length - 1;
    return `<div class="rc" title="${esc(alts.map(nm).join(' ou '))}">${ico(first, 'big')}<span>${esc(nm(first))}${more ? ` <b>+${more}</b>` : ''}</span></div>`;
  };
  const altsHtml = alts => alts.map(a => alink(a, `${ico(a)}${nmBoth(a)}`)).join(' <span class="mut">ou</span> ');
  function craftHtml(rec) {
    const how = (J.recipeNames || {})[rec.type] || pretty(rec.type);
    const grid = rec.grid ? `<div class="rgrid">${rec.grid.flat().map(cellAlts).join('')}</div>` : '';
    const alt = rec.ing.some(i => i.alts.length > 1) ? '<div class="mut jsmall">Onde aparece "+N", qualquer uma das opções serve (passe o mouse para ver).</div>' : '';
    return `<div class="icraft"><div><b>${esc(how)}</b>${rec.count > 1 ? ` · rende ${rec.count}` : ''}</div>${grid}
      <ul class="jlist">${rec.ing.map(i => `<li>${i.n}× ${altsHtml(i.alts)}</li>`).join('')}</ul>${alt}</div>`;
  }
  window.vItem = function () {
    const app = document.getElementById('app');
    const id = itemFromUrl(state.detail);
    const n = J.items[id], s = SRC[id];
    if (!n && !s) {
      app.innerHTML = `<div class="crumbs"><a href="${H('items')}">Itens</a> <span class="mut">›</span> <b>Item não encontrado</b></div>
        <div class="note">Não encontrei esse item. Volte para a <a href="${H('journey')}">Jornada</a> e clique em um item de outro Pokémon.</div>`;
      return;
    }
    const nn = n || {pt: pretty(id), en: pretty(id)};
    const flags = srcFlags(id);
    const sec = (title, body) => `<div class="panel"><h3>${title}</h3>${body}</div>`;
    let html = `<div class="crumbs"><a href="${H('items')}">Itens</a> <span class="mut">›</span> <b>${esc(nn.pt)}</b></div>
      <div class="panel idetail"><div class="ipic">${ico(id, 'xl')}</div><div>
        <h2>${both(nn.pt, nn.en)}</h2>
        ${nn.desc ? `<p>${esc(nn.desc)}</p>` : ''}
        <div class="iflags"><b>Como conseguir:</b> ${flags.length ? flags.map(([e, t]) => `<span class="iflag">${e} ${esc(t)}</span>`).join('') : '<span class="mut">não achei nos arquivos do modpack (veja abaixo)</span>'}</div>
      </div></div>`;
    if (s && s.craft.length) {
      html += sec('🔨 Como fazer', s.craft.slice(0, 3).map(craftHtml).join('<hr class="ihr">') +
        (s.craft.length > 3 ? `<p class="mut jsmall">Há mais ${s.craft.length - 3} receita(s) para o mesmo item.</p>` : ''));
    }
    if (s && s.drops.length) {
      const rows = [...s.drops].sort((a, b) => (b.spawns - a.spawns) || (b.pct - a.pct)).filter(d => S[d.sp]);
      const show = rows.slice(0, 18);
      html += sec(`🎁 Cai de Pokémon derrotados (${rows.length})`,
        `<p class="mut jsmall">Chance de soltar o item ao derrotar o Pokémon na natureza. 100% é garantido. Os que spawnam no seu modpack aparecem primeiro.</p>
         <div class="idrops">${show.map(d => `<a class="idrop${d.spawns ? '' : ' no'}" href="${H('poke', d.sp)}">${img(S[d.sp])}<span><b>${esc(S[d.sp].name)}</b><br>
           <span class="mut jsmall">${d.pct >= 100 ? 'sempre' : esc(String(d.pct).replace('.', ',')) + '%'}${d.qty ? ' · ' + esc(d.qty) + ' un.' : ''}${d.spawns ? '' : ' · não spawna'}</span></span></a>`).join('')}</div>
         ${rows.length > show.length ? `<p class="mut jsmall">…e mais ${rows.length - show.length} Pokémon.</p>` : ''}`);
    }
    if (s && s.chests.length) {
      html += sec('📦 Onde achar',
        `<p class="mut jsmall">Aparece nas tabelas de loot abaixo. A chance depende de cada estrutura, e itens mais úteis costumam ser mais raros.</p>
         <ul class="jlist">${s.chests.map(c => `<li><b>${esc(c.label)}</b>${c.where.length ? `<div>${c.where.map(w => `<span class="chip">${esc(w)}</span>`).join('')}${c.n > c.where.length ? `<span class="mut jsmall"> +${c.n - c.where.length}</span>` : ''}</div>` : ''}</li>`).join('')}</ul>`);
    }
    const buy = s ? s.shop.filter(x => x.kind === 'shop') : [], sell = s ? s.shop.filter(x => x.kind === 'bank') : [];
    html += sec('🛒 Loja (CobbleDollars)', buy.length
      ? `<ul class="jlist">${buy.map(x => `<li>À venda na loja${x.cat ? ` (${esc(x.cat)})` : ''} por <b>${esc(x.price)}</b> CobbleDollars.</li>`).join('')}</ul>`
      : '<p class="mut">Este item <b>não está à venda</b> na loja padrão do CobbleDollars. Lojas criadas pelo seu servidor não aparecem aqui.</p>');
    if (sell.length) html += sec('💰 Vender', `<p>O banco compra por <b>${esc(sell[0].price)}</b> CobbleDollars cada.</p>`);
    if (s && s.usedIn.length) {
      html += sec('🧩 Serve para fazer', `<div>${s.usedIn.map(u => alink(u, `<span class="chip">${ico(u)}${esc(nm(u))}</span>`)).join('')}${s.usedInN > s.usedIn.length ? `<span class="mut jsmall"> e mais ${s.usedInN - s.usedIn.length}</span>` : ''}</div>`);
    }
    if (!s || (!s.craft.length && !s.drops.length && !s.chests.length && !buy.length)) {
      html += `<div class="note">ℹ️ Não encontrei receita, drop de Pokémon, baú nem loja para este item nos arquivos do modpack. Ele pode vir de um evento, de uma troca ou de uma loja do seu servidor. Pergunte no servidor ou veja a wiki do Cobbleverse.</div>`;
    }
    html += `<p class="mut jsmall">Levantado dos arquivos do COBBLEVERSE ${esc(D.meta.version)}: receitas, tabelas de loot, drops dos Pokémon e a configuração do CobbleDollars.</p>`;
    app.innerHTML = html;
  };
  // ---------- aba Itens: todos os itens da jornada e como conseguir cada um ----------
  window.vItems = function () {
    const app = document.getElementById('app');
    const q0 = new URLSearchParams(location.hash.split('?')[1] || '');
    const st = {q: q0.get('q') || '', how: q0.get('c') || ''};
    const uniq = a => [...new Set(a.filter(Boolean))];
    const held = uniq(J.regions.flatMap(r => r.steps.flatMap(s => s.team.map(p => p.itemId))));
    const keys = uniq(J.regions.flatMap(r => r.steps.map(s => s.map && s.map.cost)));
    const HOW = {craft: ['🔨 Dá para fazer', s => s.craft.length], drop: ['🎁 Cai de Pokémon', s => s.drops.length],
                 chest: ['📦 Baús e estruturas', s => s.chests.length], shop: ['🛒 À venda na loja', s => s.shop.some(x => x.kind === 'shop')]};
    const card = id => { const n = J.items[id] || {pt: pretty(id), en: pretty(id)}; const f = srcFlags(id);
      return `<a class="icard" href="${itemHref(id)}">${ico(id, 'big')}<span><b>${esc(n.pt)}</b>${n.en && n.en !== n.pt ? `<br><small class="mut">${esc(n.en)}</small>` : ''}
        <br><span class="srcb">${f.map(([e, t]) => `<span title="${esc(t)}">${e}</span>`).join('') || '<span class="mut jsmall">sem fonte nos arquivos</span>'}</span></span></a>`; };
    app.innerHTML = `<h2>🎒 Itens da jornada</h2>
      <p class="lead">Itens que os líderes seguram e itens-chave dos ginásios. Clique em um para ver <b>como conseguir</b>: receita, Pokémon que soltam, baús e estruturas, e se vende na loja. Os selos: 🔨 dá para fazer · 🎁 cai de Pokémon · 📦 baús e estruturas · 🛒 loja.</p>
      <div class="bar"><input type="search" id="iq" placeholder="🔎 Buscar item…" value="${esc(st.q)}">
        <select id="ic"><option value="">Qualquer forma de conseguir</option>${Object.entries(HOW).map(([k, v]) => `<option value="${k}"${st.how === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select>
        <span class="mut" id="icnt"></span></div><div id="iout"></div>`;
    const draw = () => {
      const t = st.q.trim().toLowerCase(), h = HOW[st.how];
      const ok = id => { const n = J.items[id] || {pt: '', en: ''}, s = SRC[id];
        return (!t || (n.pt + ' ' + n.en + ' ' + id).toLowerCase().includes(t)) && (!h || (s && h[1](s))); };
      const byName = (a, b) => ((J.items[a] || {}).pt || a).localeCompare((J.items[b] || {}).pt || b, 'pt');
      const H1 = held.filter(ok).sort(byName), K1 = keys.filter(ok).sort(byName);
      document.getElementById('icnt').textContent = (H1.length + K1.length) + ' itens';
      document.getElementById('iout').innerHTML =
        (H1.length ? `<h3>Itens que os Pokémon dos líderes seguram (${H1.length})</h3><div class="icards">${H1.map(card).join('')}</div>` : '') +
        (K1.length ? `<h3>Itens-chave dos ginásios (${K1.length})</h3><p class="mut jsmall">Cada ginásio pede um item-chave que você troca com o cartógrafo por um mapa.</p><div class="icards">${K1.map(card).join('')}</div>` : '') ||
        '<p class="mut">Nenhum item com esses filtros.</p>';
    };
    const sync = () => setQuery({q: st.q.trim(), c: st.how});
    document.getElementById('iq').oninput = e => { st.q = e.target.value; sync(); draw(); };
    document.getElementById('ic').oninput = e => { st.how = e.target.value; sync(); draw(); };
    draw();
  };
  // app.js roda a rota antes deste arquivo carregar: se a página abriu direto em #/jornada, #/itens ou #/item, desenha agora
  if (['journey', 'item', 'items'].includes(state.view)) route();
})();
