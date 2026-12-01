const D = window.DATA, S = D.species, SP = D.spawns, TG = D.tags, N = D.names, SETS = D.sets || {}, G = window.GUIDES || {};
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const COL = {normal:'#9099a1',fire:'#ff9c54',water:'#4d90d5',electric:'#e8c71f',grass:'#63bc5a',ice:'#74cec0',fighting:'#ce416b',poison:'#ab6ac8',ground:'#d97746',flying:'#8fa8dd',psychic:'#f97176',bug:'#90c12c',rock:'#c7b78b',ghost:'#5269ac',dragon:'#0a6dc4',dark:'#5a5465',steel:'#5a8ea2',fairy:'#ec8fe6',stellar:'#7c8cff'};
const TYPES = Object.keys(COL).filter(t => Object.values(S).some(s => s.types.includes(t)));
const tPt = t => (N.game.types && N.game.types[t]) || t;
const BUCKETS = ['common','uncommon','rare','ultra-rare'];
const BN = {common:'Comum',uncommon:'Incomum',rare:'Raro','ultra-rare':'Ultra-raro'};
const BDESC = {common:'aparece com frequência',uncommon:'aparece de vez em quando',rare:'difícil de achar','ultra-rare':'muito difícil de achar'};
const POSN = {grounded:'andando em terra',fishing:'pescando',submerged:'debaixo d\'água',surface:'na superfície da água',seafloor:'no fundo do mar'};
const STN = {hp:'PV',atk:'Atq',def:'Def',spa:'Atq.Esp',spd:'Def.Esp',spe:'Vel'};
const STLONG = {hp:'PV (vida)',atk:'Ataque',def:'Defesa',spa:'Ataque Especial',spd:'Defesa Especial',spe:'Velocidade'};
const NAT = {adamant:['atk','spa'],bold:['def','atk'],brave:['atk','spe'],calm:['spd','atk'],careful:['spd','spa'],gentle:['spd','def'],hasty:['spe','def'],impish:['def','spa'],jolly:['spe','spa'],lax:['def','spd'],lonely:['atk','def'],mild:['spa','def'],modest:['spa','atk'],naive:['spe','spd'],naughty:['atk','spd'],quiet:['spa','spe'],rash:['spa','spd'],relaxed:['def','spe'],sassy:['spd','spe'],timid:['spe','atk'],hardy:null,docile:null,serious:null,bashful:null,quirky:null};
const sprite = s => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${s.dex}.png`;
const img = s => `<img loading="lazy" src="${sprite(s)}" alt="" onerror="this.style.visibility='hidden'">`;
const tchip = t => `<span class="t" style="background:${COL[t]||'#555'}">${esc(tPt(t))}</span>`;
const both = (pt, en) => pt && en && pt.toLowerCase() !== en.toLowerCase() ? `${esc(pt)} <small>(${esc(en)})</small>` : esc(pt || en);

$('#meta').textContent = `${D.meta.pack} ${D.meta.version} · Minecraft ${D.meta.mc} · ${D.meta.species} espécies · ${D.meta.spawns} regras de spawn`;

// ---------- índices ----------
const byPoke = {};
SP.forEach(s => (byPoke[s.pokemon] ||= []).push(s));
const list = Object.values(S).sort((a, b) => a.dex - b.dex || a.name.localeCompare(b.name));
const RANKB = {'ultra-rare':3, rare:2, uncommon:1, common:0};
const rarest = id => (byPoke[id] || []).reduce((m, s) => RANKB[s.bucket] > (m === null ? -1 : RANKB[m]) ? s.bucket : m, null);
const BCOL = {common:'#3b4d70',uncommon:'#2d7a60',rare:'#c58a1c','ultra-rare':'#b043a0'};
const preOf = s => s.preEvolution ? String(s.preEvolution).split(':').pop().split(' ')[0].toLowerCase() : null;
function whereTo(s) {   // onde achar (ou de quem evolui)
  const direct = rarest(s.id);
  if (direct) return {txt: `Spawna: ${BN[direct].toLowerCase()}`, ok: true};
  let cur = s, hops = 0, chain = [];
  while (preOf(cur) && S[preOf(cur)] && hops++ < 4) { cur = S[preOf(cur)]; chain.push(cur); if (rarest(cur.id)) return {txt: `Evolui de ${cur.name} (${BN[rarest(cur.id)].toLowerCase()})`, ok: true}; }
  return {txt: 'Não spawna: evento, estrutura ou troca', ok: false};
}
const bioLabel = (b, no) => { const n = N.biomes[b] || {pt: b, en: b}; return `<span class="chip${no?' no':''}" title="${esc(b.startsWith('#') ? (TG[b.slice(1)]||[]).slice(0,40).join(', ') : b)}">${no?'não em: ':''}${b.startsWith('#')?'🏷 ':''}${both(n.pt, n.en)}</span>`; };
const structLabel = (x, no) => { const n = N.structs[x] || {pt: x, en: x}; return `<span class="chip${no?' no':''}">${no?'longe de: ':'🏛 perto de: '}${both(n.pt, n.en)}</span>`; };
const TIMEN = {day:'de dia',night:'de noite',dusk:'ao entardecer',dawn:'ao amanhecer',noon:'ao meio-dia',midnight:'à meia-noite'};
function condChips(c, no) {
  const out = [], add = t => out.push(`<span class="chip${no?' no':''}">${no?'não: ':''}${esc(t)}</span>`);
  for (const [k, v] of Object.entries(c || {})) {
    if (k === 'biomes') continue;
    if (k === 'structures') [].concat(v).forEach(x => out.push(structLabel(x, no)));
    else if (k === 'timeRange') add('horário: ' + (TIMEN[v] || v));
    else if (k === 'isRaining') add(v ? 'só com chuva' : 'sem chuva');
    else if (k === 'isThundering') add(v ? 'só em tempestade' : 'sem tempestade');
    else if (k === 'canSeeSky') add(v ? 'a céu aberto' : 'debaixo de teto / caverna');
    else if (k === 'minSkyLight') { if (v > 0) add('com luz do céu (≥ ' + v + ')'); }
    else if (k === 'maxSkyLight') { if (v < 15) add('pouca luz do céu (≤ ' + v + ')'); }
    else if (k === 'maxLight') add('escuro (luz ≤ ' + v + ')');
    else if (k === 'neededNearbyBlocks') add('perto de: ' + [].concat(v).map(x => String(x).replace(/^#?[^:]+:/, '').replace(/_/g, ' ')).join(', '));
    else if (k === 'neededBaseBlocks') add('em cima de: ' + [].concat(v).map(x => String(x).replace(/^#?[^:]+:/, '').replace(/_/g, ' ')).join(', '));
    else if (k === 'dimensions') add('dimensão: ' + [].concat(v).map(x => String(x).replace(/^[^:]+:/, '')).join(', '));
    else if (k === 'moonPhase') add('fase da lua específica');
    else if (k === 'minY') add('altura Y ≥ ' + v); else if (k === 'maxY') add('altura Y ≤ ' + v);
    else if (k === 'minLureLevel') add('isca nível ≥ ' + v); else if (k === 'maxLureLevel') add('isca nível ≤ ' + v);
    else if (k === 'isSlimeChunk') add(v ? 'em chunk de slime' : 'fora de chunk de slime');
    else if (k === 'rodType') add('vara: ' + v); else if (k === 'bait') add('isca: ' + String(v).replace(/^[^:]+:/, ''));
    else add(k + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v));
  }
  return out.join('');
}
function spawnCard(s) {
  return `<div class="sp"><span class="b ${esc(s.bucket)}" title="${esc(BDESC[s.bucket]||'')}">${esc(BN[s.bucket] || s.bucket)}</span>
    <b>nível ${esc(s.level)}</b> <span class="mut">· ${esc(POSN[s.pos] || s.pos || '')} · peso ${esc(s.weight)}</span>
    <div>${(s.cond.biomes||[]).map(b => bioLabel(b)).join('')}${(s.anti.biomes||[]).map(b => bioLabel(b, true)).join('')}${condChips(s.cond, false)}${condChips(s.anti, true)}</div></div>`;
}

// ---------- traduções do jogo ----------
const gm = (kind, name) => { const pt = (N.game[kind] || {})[name]; return pt ? both(pt, name) : esc(name); };
const gms = (kind, str) => String(str).split(' / ').map(p => gm(kind, p)).join(' <span class="mut">ou</span> ');
const natPt = n => (N.game.natures || {})[String(n).toLowerCase()] || n;
const natTxt = n => { const k = String(n).toLowerCase(), e = NAT[k]; return `${esc(natPt(n))} <small>(${esc(n)})</small> — ${e ? `sobe <b>${STN[e[0]]}</b>, desce <b>${STN[e[1]]}</b>` : 'neutra (não muda nada)'}`; };
const evTxt = evs => { const e = Object.entries(evs || {}).filter(([, v]) => v > 0); return e.length ? e.map(([k, v]) => `${v} ${STN[k] || k}`).join(' + ') : 'sem investimento específico'; };

function role(s, set) {
  const e = set ? set.evs || {} : null;
  const st = s.stats;
  let a, sp, bulk;
  if (e && Object.keys(e).length) { a = e.atk || 0; sp = e.spa || 0; bulk = (e.hp || 0) + (e.def || 0) + (e.spd || 0); var fast = (e.spe || 0) >= 200; }
  else { a = st.atk; sp = st.spa; bulk = (st.hp + st.def + st.spd) / 2; var fast = st.spe >= 100; }
  const phys = a >= sp, off = Math.max(a, sp);
  const offStrong = e && Object.keys(e).length ? off >= 200 : off >= 100;
  const bulkStrong = e && Object.keys(e).length ? bulk >= 200 : bulk >= 150;
  if (offStrong && fast) return phys ? 'Atacante físico veloz: bate forte e antes do adversário.' : 'Atacante especial veloz: dispara golpes especiais antes do adversário.';
  if (offStrong && bulkStrong) return phys ? 'Atacante físico resistente: aguenta bem e ainda bate forte.' : 'Atacante especial resistente: aguenta bem e ainda bate forte.';
  if (offStrong) return phys ? 'Atacante físico: seus golpes de contato causam muito dano.' : 'Atacante especial: seus golpes à distância causam muito dano.';
  if (bulkStrong) return 'Tanque: aguenta muitos golpes e serve para segurar o time.';
  return 'Pokémon de apoio: ajuda o time com golpes de status.';
}
function autoSummary(s) {
  const sets = SETS[s.id];
  if (!sets) return `<p>${esc(role(s))} <span class="mut">(resumo automático pelos atributos base; sem set competitivo conhecido)</span></p>`;
  const x = sets[0];
  return `<p>${esc(role(s, x))}</p><p>Golpes mais comuns: ${x.moves.map(m => gms('moves', m)).join(', ')}.</p>`;
}
function setCard(s, x) {
  return `<div class="sp"><b>${esc(x.name)}</b> <span class="mut">· formato ${esc(x.fmt.toUpperCase())}${x.form ? ' · ' + esc(x.form) : ''}</span>
    <p style="margin:6px 0">${esc(role(s, x))}</p>
    <div class="kv"><b>Golpes</b><span>${x.moves.map(m => gms('moves', m)).join('<br>')}</span>
    <b>Item</b><span>${x.item ? gms('items', x.item) : '—'}</span>
    <b>Habilidade</b><span>${x.ability ? gms('abilities', x.ability) : '—'}</span>
    <b>Natureza</b><span>${x.nature ? natTxt(x.nature) : '—'}</span>
    <b>EVs</b><span>${esc(evTxt(x.evs))}</span>
    ${x.tera ? `<b>Tera</b><span>${x.tera.split(' / ').map(t => esc(tPt(t.toLowerCase()))).join(' ou ')}</span>` : ''}</div></div>`;
}

// ---------- estado ----------
const F = {q: '', t: '', r: '', lim: 120};
const B = {sel: '', pos: ''};
const R = {m: 'bst', fin: true, leg: true, top: 10};
const state = {view: 'poke', detail: null, from: 'poke'};
function go(view, id) {
  if (id) state.from = state.view === 'poke' && state.detail ? state.from : state.view;
  state.view = view; state.detail = id || null;
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  render(); scrollTo({top: 0});
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go]');
  if (t) { e.preventDefault(); go(t.dataset.go, t.dataset.id); }
});
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));

// ---------- telas ----------
function vDetail(id) {
  const s = S[id], sps = byPoke[id] || [], mx = 160;
  const pre = preOf(s), evoTo = list.filter(x => preOf(x) === id);
  const w = whereTo(s), hand = G[id];
  app.innerHTML = `<span class="back" data-go="${state.from || 'poke'}">← voltar</span>
  <div class="panel detail" style="border-top:3px solid ${COL[s.types[0]]||'#555'}"><div class="pic">${img(s)}</div><div>
    <h2>#${s.dex} ${esc(s.name)}</h2>${s.types.map(tchip).join('')}
    <p class="mut" style="margin:8px 0">Habilidades: ${s.abilities.map(a => { const k = a.replace('h:', ''); return esc((N.game.abilityIds || {})[k] || k) + (a.startsWith('h:') ? ' (oculta)' : ''); }).join(', ') || '—'}</p>
    ${Object.entries(s.stats).map(([k, v]) => `<div class="stat"><span>${STN[k]}</span><b>${v}</b><span class="tr"><i style="width:${Math.min(100, v / mx * 100)}%"></i></span></div>`).join('')}
    <div class="mut" style="margin-top:6px">Total: <b style="color:var(--tx)">${s.bst}</b> · ${s.evolves ? 'ainda evolui' : 'forma final'}</div>
    ${Object.keys(s.ev || {}).length ? `<div class="mut">Ao derrotar na natureza dá EVs: <b style="color:var(--tx)">${esc(evTxt(s.ev))}</b> (<a href="#" data-go="guide">o que é isso?</a>)</div>` : ''}
    <div style="margin-top:8px">${pre && S[pre] ? `Evolui de <a href="#" data-go="poke" data-id="${esc(pre)}">${esc(S[pre].name)}</a>. ` : ''}${evoTo.length ? 'Evolui para ' + evoTo.map(x => `<a href="#" data-go="poke" data-id="${esc(x.id)}">${esc(x.name)}</a>`).join(', ') + '.' : ''}</div>
  </div></div>
  <div class="panel"><h3>💡 Como jogar com ele</h3>
    ${hand ? `<p>${esc(hand)}</p><div class="tip">Resumo escrito à mão para iniciantes. Termos como EVs e natureza estão explicados no <a href="#" data-go="guide">Guia do iniciante</a>.</div>` : autoSummary(s)}
  </div>
  ${SETS[id] ? `<div class="panel"><h3>⚔️ Montagens usadas por jogadores competitivos</h3>
    <div class="note">Vêm do <b>Smogon</b>, o maior site de batalhas competitivas. São sugestões de como jogadores experientes costumam montar este Pokémon. Você não precisa seguir à risca, mas ajuda a ter uma ideia de bons golpes, item e atributos para investir.</div>
    <div class="sets">${SETS[id].map(x => setCard(s, x)).join('')}</div></div>` : ''}
  <div class="panel"><h3>📍 Onde achar (${sps.length} regra${sps.length === 1 ? '' : 's'} de spawn)</h3>
    <p class="mut">${esc(w.txt)}</p>
    ${sps.length ? sps.map(spawnCard).join('') : '<p class="mut">Sem spawn natural neste modpack. Pode vir de evolução, raid, estrutura especial ou outro meio.</p>'}</div>`;
}

function vPoke() {
  if (state.detail) return vDetail(state.detail);
  app.innerHTML = `<h2>Pokémon do modpack</h2>
    <p class="lead">Procure um Pokémon, filtre por tipo ou raridade e clique para ver stats, onde achar e como jogar.</p>
    <div class="bar" id="fbar"><input type="search" id="q" placeholder="🔎 Buscar por nome ou número…" value="${esc(F.q)}">
    <select id="ft"><option value="">Todos os tipos</option>${TYPES.map(t => `<option value="${t}"${F.t === t ? ' selected' : ''}>${esc(tPt(t))}</option>`).join('')}</select>
    <select id="fr"><option value="">Qualquer raridade</option><option value="spawn"${F.r === 'spawn' ? ' selected' : ''}>Só os que spawnam</option>${BUCKETS.map(b => `<option value="${b}"${F.r === b ? ' selected' : ''}>${BN[b]}</option>`).join('')}</select>
    <span class="mut" id="cnt"></span></div>
    <div class="grid" id="g"></div><div style="text-align:center;margin:16px"><button class="ghost" id="more">Mostrar mais</button></div>`;
  const draw = () => {
    const t = F.q.trim().toLowerCase();
    const r = list.filter(s => (!t || s.name.toLowerCase().includes(t) || String(s.dex) === t) && (!F.t || s.types.includes(F.t)) &&
      (!F.r || (F.r === 'spawn' ? (byPoke[s.id] || []).length : (byPoke[s.id] || []).some(x => x.bucket === F.r))));
    $('#cnt').textContent = r.length + ' resultados';
    $('#g').innerHTML = r.slice(0, F.lim).map(s => { const rb = rarest(s.id); return `<div class="poke" style="--tc:${COL[s.types[0]]||'#555'}" data-go="poke" data-id="${esc(s.id)}">${rb ? `<span class="dot" style="background:${BCOL[rb]}" title="${BN[rb]}"></span>` : ''}${img(s)}<div class="n">${esc(s.name)}</div><div class="d">#${s.dex}</div>${s.types.map(tchip).join('')}</div>`; }).join('');
    $('#more').style.display = r.length > F.lim ? '' : 'none';
  };
  $('#q').oninput = e => { F.q = e.target.value; F.lim = 120; draw(); };
  $('#ft').oninput = e => { F.t = e.target.value; F.lim = 120; draw(); };
  $('#fr').oninput = e => { F.r = e.target.value; F.lim = 120; draw(); };
  $('#more').onclick = () => { F.lim += 240; draw(); };
  draw();
}

function biomeMatch(s, key) {
  const hit = arr => (arr || []).some(b => b === key || (b.startsWith('#') && !key.startsWith('#') && (TG[b.slice(1)] || []).includes(key)));
  return (s.cond.biomes || []).length > 0 && hit(s.cond.biomes) && !hit(s.anti.biomes);
}
function vBiome() {
  const all = [...new Set(SP.flatMap(s => s.cond.biomes || []))];
  const nm = b => (N.biomes[b] || {pt: b}).pt;
  const lab = b => { const n = N.biomes[b] || {pt: b, en: b}; return n.pt.toLowerCase() === n.en.toLowerCase() ? n.pt : `${n.pt} (${n.en})`; };
  const grp = (f) => all.filter(f).sort((a, b) => nm(a).localeCompare(nm(b), 'pt'));
  const opts = (arr) => arr.map(b => `<option value="${esc(b)}"${B.sel === b ? ' selected' : ''}>${esc(lab(b))}</option>`).join('');
  app.innerHTML = `<h2>Onde procurar? Escolha um bioma</h2>
    <p class="lead">Um <b>bioma</b> é o tipo de terreno do Minecraft (floresta, deserto, oceano…). Os grupos com 🏷 juntam vários biomas parecidos. O nome em inglês fica ao lado, caso você veja no jogo.</p>
    <div class="bar"><select id="bs"><option value="">Escolha um bioma…</option>
      <optgroup label="Grupos de biomas 🏷">${opts(grp(b => b.startsWith('#')))}</optgroup>
      <optgroup label="Biomas específicos">${opts(grp(b => !b.startsWith('#') && !b.includes('custom_spawn')))}</optgroup>
      <optgroup label="Locais especiais do Cobbleverse">${opts(grp(b => b.includes('custom_spawn')))}</optgroup></select>
      <select id="bp"><option value="">Qualquer lugar</option>${Object.entries(POSN).map(([k, v]) => `<option value="${k}"${B.pos === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <span class="mut" id="cnt"></span></div><div id="out"></div>`;
  const draw = () => {
    if (!B.sel) { $('#out').innerHTML = '<div class="note">👆 Escolha um bioma acima para ver quais Pokémon aparecem lá, separados por raridade.</div>'; $('#cnt').textContent = ''; return; }
    const m = SP.filter(s => biomeMatch(s, B.sel) && (!B.pos || s.pos === B.pos));
    const names = [...new Set(m.map(s => s.pokemon))].filter(id => S[id]);
    $('#cnt').textContent = names.length + ' Pokémon';
    $('#out').innerHTML = BUCKETS.slice().reverse().map(b => {
      const g = [...new Set(m.filter(s => s.bucket === b).map(s => s.pokemon))].filter(id => S[id]).sort((x, y) => S[x].dex - S[y].dex);
      if (!g.length) return '';
      return `<h3><span class="b ${b}">${BN[b]}</span> <span class="mut">${BDESC[b]} · ${g.length}</span></h3><div class="grid">${g.map(id => { const s = S[id]; return `<div class="poke" style="--tc:${COL[s.types[0]]||'#555'}" data-go="poke" data-id="${esc(id)}">${img(s)}<div class="n">${esc(s.name)}</div>${s.types.map(tchip).join('')}</div>`; }).join('')}</div>`;
    }).join('') || '<p class="mut">Nenhum Pokémon encontrado com esses filtros.</p>';
  };
  $('#bs').oninput = e => { B.sel = e.target.value; draw(); };
  $('#bp').oninput = e => { B.pos = e.target.value; draw(); };
  draw();
}

const METRIC = {bst: ['Força geral', 'a soma de todos os atributos (PV, Ataque, Defesa, Ataque Esp., Defesa Esp. e Velocidade)'], atk: ['Ataque físico', 'o quanto machuca com golpes de contato'], spa: ['Ataque especial', 'o quanto machuca com golpes à distância (raios, fogo, água…)'], def: ['Defesa física', 'o quanto aguenta golpes de contato'], spd: ['Defesa especial', 'o quanto aguenta golpes à distância'], spe: ['Velocidade', 'quem é mais rápido ataca primeiro'], hp: ['PV (vida)', 'quanto dano aguenta antes de desmaiar']};
function vRank() {
  app.innerHTML = `<h2>🏆 Os melhores Pokémon de cada tipo</h2>
    <p class="lead">Aqui você descobre quais são os mais fortes de cada tipo. O número à direita é a <b id="mtxt"></b>. Quanto maior, mais forte. Clique em um Pokémon para ver como achar e como jogar com ele.</p>
    <div class="bar" id="rbar"><label class="mut">Ordenar por:&nbsp;<select id="rm">${Object.entries(METRIC).map(([k, v]) => `<option value="${k}"${R.m === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" id="rf"${R.fin ? ' checked' : ''}> Só formas finais (já evoluídos)</label>
    <label class="chk"><input type="checkbox" id="rl"${R.leg ? ' checked' : ''}> Esconder lendários (quase impossíveis de achar)</label>
    <select id="rt"><option value="5"${R.top === 5 ? ' selected' : ''}>Top 5</option><option value="10"${R.top === 10 ? ' selected' : ''}>Top 10</option><option value="20"${R.top === 20 ? ' selected' : ''}>Top 20</option></select></div>
    <div class="rank" id="out"></div>`;
  const draw = () => {
    const [nm, ds] = METRIC[R.m];
    $('#mtxt').innerHTML = `${esc(nm.toLowerCase())}: ${esc(ds)}`;
    const val = s => R.m === 'bst' ? s.bst : s.stats[R.m], max = R.m === 'bst' ? 720 : 255;
    $('#out').innerHTML = TYPES.map(t => {
      const r = list.filter(s => s.types.includes(t) && (!R.fin || !s.evolves) && (!R.leg || !s.labels.some(l => /legendary|mythical|paradox|ultra_beast/.test(l))))
        .sort((a, b) => val(b) - val(a) || a.dex - b.dex).slice(0, R.top);
      return `<div class="panel" style="--tc:${COL[t]}"><h3>${tchip(t)}</h3>${r.map((s, i) => { const w = whereTo(s); return `<div class="row" data-go="poke" data-id="${esc(s.id)}"><span class="mut">${i + 1}</span>${img(s)}<div><b>${esc(s.name)}</b><div class="w">${w.ok ? '✅' : '⚠️'} ${esc(w.txt)}</div><div class="meter"><i style="width:${Math.min(100, val(s) / max * 100)}%"></i></div></div><div class="v">${val(s)}<small>${R.m === 'bst' ? 'total' : esc(STN[R.m])}</small></div></div>`; }).join('') || '<span class="mut">Nenhum com esses filtros</span>'}</div>`;
    }).join('');
  };
  $('#rm').oninput = e => { R.m = e.target.value; draw(); };
  $('#rf').oninput = e => { R.fin = e.target.checked; draw(); };
  $('#rl').oninput = e => { R.leg = e.target.checked; draw(); };
  $('#rt').oninput = e => { R.top = +e.target.value; draw(); };
  draw();
}

// ---------- guia do iniciante ----------
const OFF = {normal:[],fire:['grass','ice','bug','steel'],water:['fire','ground','rock'],electric:['water','flying'],grass:['water','ground','rock'],ice:['grass','ground','flying','dragon'],fighting:['normal','ice','rock','dark','steel'],poison:['grass','fairy'],ground:['fire','electric','poison','rock','steel'],flying:['grass','fighting','bug'],psychic:['fighting','poison'],bug:['grass','psychic','dark'],rock:['fire','ice','flying','bug'],ghost:['psychic','ghost'],dragon:['dragon'],dark:['psychic','ghost'],steel:['ice','rock','fairy'],fairy:['fighting','dragon','dark']};
function vGuide() {
  const natRows = Object.entries(NAT).map(([k, e]) => `<tr><td>${esc(natPt(k))} <small class="mut">(${k})</small></td><td>${e ? '▲ ' + STN[e[0]] : '—'}</td><td>${e ? '▼ ' + STN[e[1]] : '—'}</td></tr>`).join('');
  const typeRows = Object.keys(OFF).map(t => `<tr><td>${tchip(t)}</td><td>${OFF[t].map(tchip).join('') || '<span class="mut">nenhum</span>'}</td></tr>`).join('');
  app.innerHTML = `<div class="guide"><h2>📖 Guia do iniciante</h2>
  <p class="lead">Nunca jogou Pokémon? Sem problema. Aqui estão os termos que aparecem neste site, em linguagem simples.</p>
  <div class="panel"><h3>Como usar este site</h3><ul>
    <li><b>🔎 Pokémon:</b> procure pelo nome e clique para ver stats, onde achar e como jogar.</li>
    <li><b>🌲 Por bioma:</b> escolha onde você está e veja quem pode aparecer.</li>
    <li><b>🏆 Melhores por tipo:</b> descubra os mais fortes de cada tipo.</li>
    <li>Quer rever o tutorial? Clique em <b>❓ Ver tutorial</b> lá em cima.</li></ul></div>
  <div class="panel"><h3>Os 6 atributos (stats)</h3>
    <p>Todo Pokémon tem 6 números que dizem no que ele é bom. Quanto maior, melhor.</p><ul>
    <li><b>PV:</b> a vida. Quando chega a zero, o Pokémon desmaia.</li>
    <li><b>Atq (Ataque):</b> força dos golpes <i>físicos</i> (soco, mordida, investida).</li>
    <li><b>Def (Defesa):</b> resistência a golpes físicos.</li>
    <li><b>Atq.Esp (Ataque Especial):</b> força dos golpes <i>especiais</i> (fogo, raio, água, psíquicos).</li>
    <li><b>Def.Esp (Defesa Especial):</b> resistência a golpes especiais.</li>
    <li><b>Vel (Velocidade):</b> quem tem mais velocidade ataca primeiro no turno.</li></ul>
    <p>O <b>Total</b> é a soma dos seis. É um bom jeito rápido de comparar a força geral. Pokémon fracos ficam perto de 300, e os mais fortes passam de 600.</p></div>
  <div class="panel"><h3>Tipos: quem ganha de quem</h3>
    <p>Cada golpe e cada Pokémon tem um tipo. Se o tipo do golpe é <b>forte contra</b> o tipo do alvo, o dano é <b>dobrado</b>. Na tabela abaixo, cada tipo à esquerda causa dano dobrado nos tipos da direita.</p>
    <table>${typeRows}</table>
    <p class="mut">Atenção: alguns tipos não causam nenhum dano em outros (ex.: Normal e Lutador não acertam Fantasma, Elétrico não acerta Terra, Terra não acerta Voador).</p>
    <div class="tip">Bônus: se o golpe é do mesmo tipo do Pokémon que o usa, ele ganha 50% a mais de dano. Isso se chama <b>STAB</b>.</div></div>
  <div class="panel"><h3>IVs: a "genética"</h3>
    <p>Cada Pokémon nasce com um valor escondido de 0 a 31 em cada atributo. É o <b>IV</b>. 31 é o máximo. Dois Pokémon da mesma espécie podem ser um pouco diferentes por causa disso. Os IVs são sorteados quando o Pokémon aparece e normalmente não mudam.</p>
    <p class="mut">O Cobbleverse tem itens como as <b>Bottle Caps</b>, que mexem nos IVs. Veja a wiki do pack ou pergunte no servidor como conseguir.</p></div>
  <div class="panel"><h3>EVs: o "treino"</h3>
    <p>EVs são pontos de treino. Cada vez que seu Pokémon derrota outro, ele ganha EVs em atributos específicos. Cada espécie dá EVs diferentes. Na página de cada Pokémon aparece quais ele dá.</p><ul>
    <li>Máximo de <b>252</b> por atributo e <b>510</b> no total.</li>
    <li>A cada 4 EVs você ganha cerca de 1 ponto no atributo, no nível 100.</li>
    <li>Nas "montagens do Smogon", algo como <i>252 Atq + 252 Vel</i> quer dizer: treine ao máximo esses dois atributos.</li>
    <li>No Cobblemon, <b>vitaminas</b> e <b>mochis</b> (culinária) também mexem nos EVs.</li></ul></div>
  <div class="panel"><h3>Natureza</h3>
    <p>Toda criatura tem uma natureza que <b>aumenta 10% um atributo e diminui 10% outro</b>. Algumas são neutras. Um Pokémon rápido, por exemplo, fica bom com uma natureza que sobe Vel. O que importa é combinar com a função dele.</p>
    <table><tr><th>Natureza</th><th>Sobe</th><th>Desce</th></tr>${natRows}</table></div>
  <div class="panel"><h3>Habilidade e item</h3><ul>
    <li><b>Habilidade:</b> um efeito passivo do Pokémon (ex.: <i>Pressão</i>). Algumas só aparecem como <b>habilidade oculta</b>, mais rara.</li>
    <li><b>Item:</b> o Pokémon segura um objeto que ajuda na luta (ex.: <i>Sobras</i> cura um pouco a cada turno).</li></ul></div>
  <div class="panel"><h3>Golpes</h3><ul>
    <li><b>Físico:</b> usa o Ataque do Pokémon e a Defesa do alvo.</li>
    <li><b>Especial:</b> usa o Atq.Esp do Pokémon e a Def.Esp do alvo.</li>
    <li><b>Status:</b> não causa dano. Muda atributos, causa sono, cura, etc.</li>
    <li>Prefira golpes do <b>mesmo tipo</b> do Pokémon e que ele consiga usar bem (físico ou especial, conforme o forte dele).</li></ul></div>
  <div class="panel"><h3>Raridade e condições de spawn</h3>
    <p>${BUCKETS.map(b => `<span class="b ${b}">${BN[b]}</span> ${BDESC[b]}.`).join('<br>')}</p>
    <ul><li><b>Nível:</b> a faixa de nível com que ele aparece.</li>
    <li><b>Peso:</b> chance relativa dentro da raridade. Quanto maior o número, mais frequente.</li>
    <li><b>Condições:</b> horário (dia/noite), clima (chuva), luz, altura, estruturas por perto e se está pescando.</li>
    <li>Biomas com 🏷 são grupos. Por exemplo, "Floresta" inclui vários tipos de floresta.</li></ul></div>
  <div class="panel"><h3>O que é Smogon?</h3>
    <p>É a maior comunidade de batalhas competitivas de Pokémon. Os formatos <b>OU, Ubers, UU…</b> são categorias de força: <b>OU</b> é o padrão mais jogado e <b>Ubers</b> reúne os mais fortes. Neste site usamos as montagens deles só como <b>inspiração</b>. Para jogar normalmente no servidor, você não precisa seguir nada à risca.</p></div></div>`;
}

function render() { ({poke: vPoke, biome: vBiome, rank: vRank, guide: vGuide})[state.view](); }

// ---------- tutorial ----------
const STEPS = [
  {t: 'Bem-vindo! 👋', x: 'Este site mostra <b>onde cada Pokémon aparece</b> no servidor, quais são os <b>mais fortes</b> e <b>como jogar</b> com eles. Vamos dar uma volta rápida de 1 minuto.', v: 'poke', hl: null},
  {t: '🔎 Procurar um Pokémon', x: 'Na aba <b>Pokémon</b> use a busca, o filtro de <b>tipo</b> (Fogo, Água…) e o de <b>raridade</b>. A bolinha colorida no canto do cartão mostra quão raro ele é. Clique em um cartão para ver tudo sobre ele.', v: 'poke', hl: '#fbar'},
  {t: '🌲 Achar pelo lugar', x: 'Na aba <b>Por bioma</b> você escolhe onde está (floresta, deserto, oceano…) e vê <b>quem pode aparecer ali</b>, dos mais comuns aos mais raros. Os nomes vêm em português com o inglês ao lado.', v: 'biome', hl: '#bs'},
  {t: '🏆 Os mais fortes', x: 'Em <b>Melhores por tipo</b> o número à direita é a <b>força</b>: quanto maior, mais forte. Dá para ordenar por Ataque, Velocidade etc. O ✅ diz se ele aparece na natureza e o ⚠️ avisa que é preciso evoluir ou achar de outro jeito.', v: 'rank', hl: '#rbar'},
  {t: '📖 Ficou com dúvida?', x: 'O <b>Guia do iniciante</b> explica em linguagem simples o que são atributos, tipos, IVs, EVs e natureza. Dá para rever este tutorial a qualquer momento no botão <b>❓ Ver tutorial</b>.', v: 'guide', hl: '[data-v=guide]'},
];
let ti = 0;
function tour(i) {
  document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl'));
  document.body.classList.toggle('touring', i < STEPS.length);
  if (i >= STEPS.length) { $('#tour').classList.remove('on'); localStorage.setItem('tourDone', '1'); go('poke'); return; }
  ti = i; const s = STEPS[i];
  go(s.v);
  $('#tour').classList.add('on');
  if (s.hl) { const el = $(s.hl); if (el) { el.classList.add('hl'); el.scrollIntoView({block: 'center'}); } }
  $('#tcard').innerHTML = `<h4>${s.t}</h4><div>${s.x}</div><div class="btns"><span class="dots">${i + 1} / ${STEPS.length}</span>
    <button id="tskip">Pular</button>${i ? '<button id="tprev">Voltar</button>' : ''}<button class="pri" id="tnext">${i === STEPS.length - 1 ? 'Começar!' : 'Próximo'}</button></div>`;
  $('#tskip').onclick = () => tour(STEPS.length);
  $('#tnext').onclick = () => tour(i + 1);
  if (i) $('#tprev').onclick = () => tour(i - 1);
}
$('#tourBtn').onclick = () => tour(0);

render();
if (!localStorage.getItem('tourDone')) setTimeout(() => tour(0), 400);
