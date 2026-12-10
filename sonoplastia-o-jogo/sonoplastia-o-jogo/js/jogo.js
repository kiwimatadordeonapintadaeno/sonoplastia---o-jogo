// ================= Jogo: relógio, programação do culto, pedidos, paciência =================
const SEG_POR_MIN = 2.5;   // 1 minuto no jogo = 2,5 segundos de verdade
const INICIO = 20 * 60;    // 20:00
const DURACAO = 150;       // até 22:30

let estado = 'inicio';     // 'inicio' | 'jogando' | 'fim'
let minuto = 0, paciencia = 100;
let microfonia = null, proxMicrofonia = 14;
const tarefas = [], fila = [];

const PESSOAS = {
  diaconisa: { nome: 'Diaconisa Marta', camisa: 0x8c3b6b, saia: true, cabelo: 0x3b2414 },
  louvor:    { nome: 'Ana (louvor)', camisa: 0xd9a441, saia: true, pele: 0x8d5a3b },
  anciao:    { nome: 'Ancião Jorge', camisa: 0x3b4a6b, cabelo: 0x9a9a9a, gravata: true },
  pastor:    { nome: 'Pastor Elias', camisa: 0x222428, gravata: true, pele: 0x9c6a48 },
  diacono:   { nome: 'Diácono Paulo', camisa: 0x2f6f4f },
  cantora:   { nome: 'Irmã Lúcia', camisa: 0x7a4fa0, saia: true },
};

// ---------- Programação do culto ----------
const hinoOk = id => () => telaoAtual === id && tocando === id && niveis.pc >= 30;
const PROGRAMA = [
  { min: 0,   p: 'diaconisa', curto: 'Avisos no telão', prazo: 8,
    texto: 'Boa noite! Coloca os AVISOS no telão, por favor.', ok: () => telaoAtual === 'avisos' },
  { min: 8,   p: 'louvor', curto: 'Hino "Grandioso És Tu"', prazo: 8,
    texto: 'Vamos começar o louvor: "Grandioso És Tu". Põe no telão e solta o playback!', ok: hinoOk('h1') },
  { min: 22,  p: 'anciao', curto: 'Oração (sem música)', prazo: 6,
    texto: 'Hora da oração. Para a música e coloca a tela de ORAÇÃO.', ok: () => telaoAtual === 'oracao' && !tocando },
  { min: 32,  p: 'louvor', curto: 'Hino "Castelo Forte"', prazo: 8,
    texto: 'Próximo hino: "Castelo Forte". Telão e playback!', ok: hinoOk('h2') },
  { min: 48,  p: 'anciao', curto: 'Leitura: Salmo 23', prazo: 6,
    texto: 'Leitura bíblica, Salmo 23. Para a música e põe a LEITURA no telão.', ok: () => telaoAtual === 'leitura' && !tocando },
  { min: 58,  p: 'cantora', curto: 'Especial "Mais Perto Quero Estar"', prazo: 6,
    texto: 'Minha música especial é "Mais Perto Quero Estar". Solta o playback, por favor!', ok: () => tocando === 'h3' && niveis.pc >= 30 },
  { min: 72,  p: 'pastor', curto: 'Sermão + subir púlpito', prazo: 8,
    texto: 'Vou pregar. Tela do SERMÃO, sem música, e sobe o PÚLPITO na mesa de som. Alguém mexeu nele!',
    ok: () => telaoAtual === 'sermao' && !tocando && niveis.pulpito >= 40,
    antes: () => { niveis.pulpito = 8; atualizaMixerUI(); } },
  { min: 92,  p: 'diacono', curto: 'Leitura de novo', prazo: 5,
    texto: 'O pastor pediu pra voltar o Salmo 23 no telão rapidinho!', ok: () => telaoAtual === 'leitura' },
  { min: 101, p: 'diacono', curto: 'Voltar pro sermão', prazo: 5,
    texto: 'Pronto, pode voltar a tela do SERMÃO.', ok: () => telaoAtual === 'sermao' },
  { min: 115, p: 'diaconisa', curto: 'Ofertório "Tu És Fiel, Senhor"', prazo: 6,
    texto: 'Vamos recolher as ofertas. Toca "Tu És Fiel, Senhor" de fundo.', ok: () => tocando === 'h5' && niveis.pc >= 30 },
  { min: 128, p: 'louvor', curto: 'Hino final "Sou Feliz com Jesus"', prazo: 8,
    texto: 'Hino final: "Sou Feliz com Jesus". Telão e playback!', ok: hinoOk('h4') },
  { min: 142, p: 'pastor', curto: 'Oração final', prazo: 6,
    texto: 'Oração final. Para a música e coloca a tela de ORAÇÃO.', ok: () => telaoAtual === 'oracao' && !tocando },
];
let idxPrograma = 0;

function criaTarefa(it) {
  if (it.antes) it.antes();
  const t = { pessoa: PESSOAS[it.p], texto: it.texto, curto: it.curto, prazo: it.prazo ?? Infinity,
              ok: it.ok, tipo: it.tipo || 'programa', mic: it.mic, visto: false, feita: false, entregue: false };
  if (t.tipo === 'pilha') t.ok = () => t.entregue;
  t.npc = chamaNPC(t.pessoa, t);
  tarefas.push(t);
  psiuSom();
}

// ---------- Paciência da igreja ----------
function perde(qtd, msg) {
  paciencia = Math.max(0, paciencia - qtd);
  if (msg) { aviso(msg, true); erroSom(); }
}
function ganha(qtd) { paciencia = Math.min(100, paciencia + qtd); }

// ---------- HUD ----------
const $ = id => document.getElementById(id);
let avisoTimer = null;
function aviso(txt, ruim) {
  const el = $('aviso');
  el.textContent = txt; el.className = 'mostra' + (ruim ? ' ruim' : '');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.className = '', 2600);
}
const horaTxt = m => { const t = INICIO + Math.floor(m); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

function atualizaHUD() {
  $('hora').textContent = horaTxt(minuto);
  const b = $('pacBarra');
  b.style.width = paciencia + '%';
  b.style.background = paciencia > 50 ? '#4ad25a' : paciencia > 25 ? '#f0b429' : '#e5483b';
  $('micsHud').innerHTML = mics.map(m =>
    `<span class="${m.bateria < 20 ? 'fraca' : ''}">${m.nome} ${m.bateria <= 0 ? 'SEM PILHA' : Math.round(m.bateria) + '%'}</span>`).join('');
  $('mao').textContent = mao ? `🔋 Na mão: pilha ${Math.round(mao.carga)}%` : '';
  $('mao').style.display = mao ? 'block' : 'none';
  const pend = tarefas.filter(t => !t.feita);
  $('tarefas').innerHTML = pend.length ? '<b>Pedidos</b>' + pend.map(t => !t.visto
    ? `<div class="novo">❗ Alguém te chamando na frente</div>`
    : `<div>${t.curto}${t.prazo !== Infinity ? ` <small>${Math.max(0, Math.ceil(t.prazo))} min</small>` : ''}</div>`).join('') : '';
  const alertas = [];
  if (microfonia) alertas.push('📢 MICROFONIA! Abaixe o canal na mesa de som');
  mics.forEach(m => { if (m.bateria <= 0) alertas.push(`🔇 ${m.nome} sem pilha!`); });
  $('alerta').innerHTML = alertas.join('<br>');
  // setas piscando pra chamar atenção
  const chamaFrente = pend.some(t => !t.visto) || (pend.some(t => t.tipo === 'pilha') && mao);
  const chamaDireita = slots.some(s => s.estado === 'carregando' && s.carga >= 100);
  let esq = false, dirr = false;
  if (chamaFrente && passos !== 0) (passos > 0 ? dirr = true : esq = true);
  if (chamaDireita && passos !== -1) dirr = true;
  btnEsq.classList.toggle('chamando', esq);
  btnDir.classList.toggle('chamando', dirr);
}

// ---------- Abrir/fechar telas ----------
function abreTela(nome) {
  telaAberta = nome;
  $(nome).classList.add('aberta');
  if (nome === 'mixer') atualizaMixerUI();
  atualizaSetas();
}
function fechaTelas() {
  if (!telaAberta) return;
  $(telaAberta).classList.remove('aberta');
  telaAberta = null;
  atualizaSetas();
}
addEventListener('keydown', e => { if (e.key === 'Escape') fechaTelas(); });

// ---------- Cliques na cena ----------
const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2();
function alvoEm(e) {
  ponteiro.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ponteiro, camera);
  for (const h of ray.intersectObjects(clicaveis, true)) {
    let o = h.object;
    while (o && !o.userData.acao) o = o.parent;
    if (o) return o;
  }
  return null;
}
renderer.domElement.addEventListener('pointerdown', e => {
  if (estado !== 'jogando' || telaAberta || Math.abs(alvo - atual) > 0.05) return;
  const o = alvoEm(e);
  if (!o) return;
  const a = o.userData.acao, d = o.userData.dados;
  if (a === 'pc') abreTela('pc');
  else if (a === 'mixer') abreTela('mixer');
  else if (a === 'caixa') clicaCaixa();
  else if (a === 'slot') clicaSlot(d);
  else if (a === 'npc') clicaNPC(d);
});
renderer.domElement.addEventListener('pointermove', e => {
  renderer.domElement.style.cursor = estado === 'jogando' && !telaAberta && alvoEm(e) ? 'pointer' : 'default';
});

// ---------- Início e fim ----------
$('btnComecar').addEventListener('click', () => {
  iniciaAudio();
  $('inicio').classList.remove('aberta');
  estado = 'jogando';
  atualizaSetas();
});
function fim(venceu) {
  estado = 'fim';
  fechaTelas();
  paraPlayback(); microfoniaSom(false);
  $('fimTitulo').textContent = venceu ? '22:30 — Culto encerrado!' : 'Você foi tirado da sonoplastia...';
  $('fimTexto').textContent = venceu
    ? `Você sobreviveu à noite com ${Math.round(paciencia)}% de paciência da igreja.`
    : `A paciência da igreja acabou às ${horaTxt(minuto)}. O ancião assumiu a mesa de som.`;
  $('fim').classList.add('aberta');
  atualizaSetas();
}
$('btnDeNovo').addEventListener('click', () => location.reload());

// ---------- Loop do jogo ----------
atualizacoes.push(dt => {
  const dtMin = dt / SEG_POR_MIN;
  minuto += dtMin;

  // programação: chama as pessoas na hora certa
  while (idxPrograma < PROGRAMA.length && PROGRAMA[idxPrograma].min <= minuto) fila.push(PROGRAMA[idxPrograma++]);

  // pilha acabando: diácono vem pedir
  mics.forEach((m, i) => {
    if (m.bateria <= 20 && !m.pedido) {
      m.pedido = true;
      fila.push({ p: 'diacono', tipo: 'pilha', mic: i, curto: `Pilha pro ${m.nome}`,
        texto: `A pilha do ${m.nome} tá acabando! Me arruma uma pilha carregada?` });
    }
  });
  while (fila.length && vagaLivre()) criaTarefa(fila.shift());

  // pedidos
  for (const t of tarefas) {
    if (t.feita) continue;
    if (t.npc.chegou && passos === 0 && !telaAberta && Math.abs(alvo - atual) < 0.05) t.visto = true;
    if (t.ok()) {
      t.feita = true; ganha(4); okSom();
      if (t.tipo === 'pilha') mics[t.mic].pedido = false;
      dispensaNPC(t.npc, t.tipo === 'pilha' ? 'Valeu pela pilha!' : 'Perfeito, obrigado!');
      continue;
    }
    if (t.npc.chegou) t.prazo -= dtMin;
    if (t.prazo <= 0) {
      t.feita = true;
      perde(20, `${t.pessoa.nome} cansou de esperar!`);
      dispensaNPC(t.npc, 'Ah... deixa pra lá.');
    }
  }

  // microfonia aleatória
  if (!microfonia && minuto >= proxMicrofonia) {
    const c = ['pulpito', 'mic1', 'mic2'][Math.floor(Math.random() * 3)];
    niveis[c] = 96;
    microfonia = { canal: c };
    microfoniaSom(true);
    if (telaAberta === 'mixer') atualizaMixerUI();
  }
  if (microfonia) {
    if (niveis[microfonia.canal] <= 70) {
      microfonia = null; microfoniaSom(false); ganha(2); okSom();
      proxMicrofonia = minuto + 12 + Math.random() * 14;
      if (telaAberta === 'mixer') atualizaMixerUI();
    } else perde(1.5 * dt);
  }

  // microfone sem pilha incomoda todo mundo
  mics.forEach(m => { if (m.bateria <= 0) perde(0.8 * dt); });

  if (telaAberta === 'mixer') atualizaMixerBat();
  atualizaHUD();

  if (paciencia <= 0) fim(false);
  else if (minuto >= DURACAO) { minuto = DURACAO; fim(true); }
});
