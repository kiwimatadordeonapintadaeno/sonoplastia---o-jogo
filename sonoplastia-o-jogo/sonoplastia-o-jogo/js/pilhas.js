// ================= Pilhas: carregador (parede da direita) e microfones =================
const TEMPO_CARGA = 22;      // segundos pra carregar de 0 a 100%
const TEMPO_EXPLODIR = 10;   // segundos depois de 100% até explodir

// prateleira com o carregador ligado na tomada
box(0.32, 0.04, 1.35, 0xdedad2, 1.7, 0.98, 0.2, dir);
box(0.2, 0.08, 0.8, 0x2a2a2d, 1.68, 1.04, 0.5, dir);

const slots = [0.25, 0.5, 0.75].map((z, i) => {
  box(0.1, 0.02, 0.09, 0x111111, 1.68, 1.085, z, dir);                    // encaixe
  const pilha = new THREE.Group();
  const matCorpo = new THREE.MeshPhongMaterial({ color: 0x2f9e44, flatShading: true, shininess: 0 });
  pilha.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.15, 8), matCorpo));
  const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 6), mat(0xc9c9c9));
  polo.position.y = 0.085; pilha.add(polo);
  pilha.position.set(1.68, 1.17, z); pilha.visible = false; dir.add(pilha);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: 0x333333 }));
  led.position.set(1.575, 1.04, z); dir.add(led);
  // área invisível maior pra facilitar o clique
  const area = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.24), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  area.position.set(1.66, 1.12, z); dir.add(area);
  clicavel(area, 'slot', i);
  const rotulo = document.createElement('div'); rotulo.className = 'rotulo';
  document.getElementById('hud').appendChild(rotulo);
  return { estado: 'vazio', carga: 0, excesso: 0, bipT: 0, pilha, matCorpo, led, rotulo, pos: new THREE.Vector3(1.68, 1.33, z) };
});

// caixa de pilhas descarregadas
const texCaixa = texCanvas(256, 180, (g, w, h) => {
  g.fillStyle = '#e0b23a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#222'; g.textAlign = 'center';
  g.font = 'bold 58px system-ui'; g.fillText('PILHAS', w / 2, h / 2 + 6);
  g.font = '24px system-ui'; g.fillText('descarregadas', w / 2, h / 2 + 46);
});
const matCaixa = mat(0xd9a92e);
const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.36),
  [matCaixa, new THREE.MeshLambertMaterial({ map: texCaixa }), matCaixa, matCaixa, matCaixa, matCaixa]);
caixa.position.set(1.7, 1.11, -0.2);
dir.add(caixa);
clicavel(caixa, 'caixa');

// pilha que o jogador está segurando (ou null)
let mao = null;

// microfones sem fio: a pilha vai gastando
const mics = [
  { nome: 'Mic 1', bateria: 65, gasto: 100 / 140, pedido: false },
  { nome: 'Mic 2', bateria: 90, gasto: 100 / 200, pedido: false },
];

function clicaCaixa() {
  if (mao) { mao = null; aviso('Você devolveu a pilha na caixa.'); }
  else { mao = { carga: 5 + Math.random() * 15 }; aviso('Pegou uma pilha descarregada. Coloque no carregador.'); }
  bip(520, 0.05, 0.1, 'sine');
}

function clicaSlot(i) {
  const s = slots[i];
  if (s.estado === 'queimado') { aviso('Esse encaixe queimou. Use outro.'); erroSom(); return; }
  if (s.estado === 'vazio') {
    if (!mao) { aviso('Pegue uma pilha na caixa primeiro.'); return; }
    s.estado = 'carregando'; s.carga = mao.carga; s.excesso = 0; mao = null;
  } else {
    if (mao) { aviso('Sua mão já está ocupada.'); return; }
    mao = { carga: Math.min(100, s.carga) };
    s.estado = 'vazio'; s.carga = 0; s.excesso = 0;
    aviso(`Pegou a pilha (${Math.round(mao.carga)}%). Leve pra quem pediu.`);
  }
  bip(700, 0.05, 0.1, 'sine');
}

function explode(s) {
  s.estado = 'queimado';
  s.matCorpo.color.setHex(0x1a1a1a);
  explosaoSom();
  const flash = document.getElementById('flash');
  flash.classList.remove('ativo'); void flash.offsetWidth; flash.classList.add('ativo');
  perde(25, 'Uma pilha EXPLODIU no carregador!');
}

atualizacoes.push(dt => {
  const t = performance.now() / 1000;
  // carregador
  slots.forEach(s => {
    s.pilha.visible = s.estado !== 'vazio';
    if (s.estado === 'carregando') {
      if (s.carga < 100) s.carga = Math.min(100, s.carga + dt * 100 / TEMPO_CARGA);
      else {
        s.excesso += dt;
        s.bipT -= dt;
        if (s.bipT <= 0) { bip(1900, 0.06, 0.18); s.bipT = Math.max(0.1, 0.9 - s.excesso * 0.09); }
        if (s.excesso >= TEMPO_EXPLODIR) explode(s);
      }
    }
    let cor = 0x333333, texto = 'vazio', classe = '';
    if (s.estado === 'carregando' && s.carga < 100) { cor = 0xff3b30; texto = Math.floor(s.carga) + '%'; }
    else if (s.estado === 'carregando') { cor = (t * (2 + s.excesso)) % 1 < 0.5 ? 0x00ff66 : 0xff2020; texto = '100% ⚠'; classe = 'perigo'; }
    else if (s.estado === 'queimado') { cor = 0x000000; texto = 'QUEIMOU'; classe = 'queimado'; }
    s.led.material.color.setHex(cor);
    // rótulo em cima do encaixe (só olhando pra direita)
    const mostra = passos === -1 && Math.abs(alvo - atual) < 0.05 && !telaAberta;
    s.rotulo.style.display = mostra ? 'block' : 'none';
    if (mostra) {
      const p = naTela(s.pos);
      s.rotulo.style.left = p.x + 'px'; s.rotulo.style.top = p.y + 'px';
      s.rotulo.textContent = texto; s.rotulo.className = 'rotulo ' + classe;
    }
  });

  // microfones
  mics.forEach((m, i) => {
    m.bateria = Math.max(0, m.bateria - dt * m.gasto);
    const d = displaysMic[i];
    if (m.bateria <= 0) d.material.color.setHex(0x220000);
    else if (m.bateria < 20) d.material.color.setHex(t % 0.6 < 0.3 ? 0xff1a1a : 0x330000);
    else d.material.color.setHex(0xff5a1f);
  });
});
