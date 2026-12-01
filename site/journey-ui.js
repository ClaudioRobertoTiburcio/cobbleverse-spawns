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
  // ícone do item (textura lida do modpack no build); se faltar, só aparece o texto
  const ico = (id, cls) => { const u = (J.icons || {})[id] || (J.icons || {})[id.replace(/^#/, '')]; return u ? `<img class="ico ${cls || ''}" src="${esc(u)}" alt="" onerror="this.remove()">` : ''; };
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

  function recipeGrid(rec) {
    if (!rec || !rec.grid) return `<ul class="jlist">${(rec ? rec.ing : []).map(i => `<li>${i.n}× ${item(i.id)}</li>`).join('')}</ul>`;
    const cells = rec.grid.flat();
    return `<div class="rgrid">${cells.map(cell).join('')}</div>
      <div class="mut jsmall">${rec.ing.map(i => `${i.n}× ${item(i.id)}`).join(' · ')}</div>`;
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
        ${p.item ? `<div class="mut jsmall">Item: ${item('cobblemon:' + p.item)}</div>` : ''}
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
        <li><b>Faça o item-chave:</b> ${item(m.cost)}${m.recipe ? recipeGrid(m.recipe) : ''}</li>
        <li><b>Faça um ${item('minecraft:map')}</b> (mapa vazio). Receita padrão do Minecraft:${blankMap()}</li>
        <li><b>Troque com o cartógrafo${r.table ? ' (perto da ' + item(r.table.id) + ')' : ''}:</b> 1 ${item(m.cost)} + 1 ${item('minecraft:map')} = mapa “${esc(m.name || 'do ginásio')}”.</li>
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
          <div class="mut jsmall">${esc(KIND[s.kind] || '')}${bn ? ' · ' + esc(bn) : ''} · time até nível ${esc(s.maxLevel)}${next ? ' · <b class="jnextb">PRÓXIMO PASSO</b>' : ''}</div></div></div>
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
  // app.js roda a rota antes deste arquivo carregar: se a página abriu direto em #/jornada, desenha agora
  if (state.view === 'journey') route();
})();
