// ================= NPCs: pessoas que vêm até a cabine pedir coisas =================
// Ficam em pé na frente da mesa de som (vista do meio). Duas vagas.
const vagas = [{ x: -0.6, z: -2.25, npc: null }, { x: 0.75, z: -2.25, npc: null }];
const npcs = [];
const vagaLivre = () => vagas.some(v => !v.npc);

function modeloPessoa(p) {
  const g = new THREE.Group();
  const pele = mat(p.pele || 0xc68a5e);
  const calca = p.saia ? mat(p.camisa) : mat(0x2b2b33);
  if (p.saia) {
    const saia = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 0.6, 6), calca); saia.position.y = 0.55; g.add(saia);
    box(0.08, 0.3, 0.08, pele, -0.08, 0.15, 0, g); box(0.08, 0.3, 0.08, pele, 0.08, 0.15, 0, g);
  } else {
    box(0.13, 0.82, 0.16, calca, -0.09, 0.41, 0, g); box(0.13, 0.82, 0.16, calca, 0.09, 0.41, 0, g);
  }
  box(0.42, 0.58, 0.24, mat(p.camisa), 0, 1.12, 0, g);                 // tronco
  box(0.1, 0.55, 0.12, mat(p.camisa), -0.27, 1.1, 0, g);              // braços
  box(0.1, 0.55, 0.12, mat(p.camisa), 0.27, 1.1, 0, g);
  box(0.08, 0.1, 0.1, pele, -0.27, 0.78, 0, g); box(0.08, 0.1, 0.1, pele, 0.27, 0.78, 0, g);
  const cabeca = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), pele); cabeca.position.y = 1.58; g.add(cabeca);
  box(0.28, 0.08, 0.26, mat(p.cabelo || 0x2a1d14), 0, 1.7, -0.02, g); // cabelo
  box(0.035, 0.035, 0.02, PRETO, -0.055, 1.6, 0.14, g);                // olhos
  box(0.035, 0.035, 0.02, PRETO, 0.055, 1.6, 0.14, g);
  if (p.gravata) box(0.06, 0.35, 0.02, mat(0x8b1d1d), 0, 1.2, 0.125, g);
  return g;
}

function chamaNPC(pessoa, tarefa) {
  const vaga = vagas.find(v => !v.npc);
  const grupo = modeloPessoa(pessoa);
  grupo.position.set(vaga.x, 0, -5);
  scene.add(grupo);
  const balao = document.createElement('div'); balao.className = 'balao';
  document.getElementById('hud').appendChild(balao);
  const npc = { pessoa, tarefa, vaga, grupo, balao, fala: null, chegou: false, saindo: false, tSair: 0 };
  vaga.npc = npc;
  clicavel(grupo, 'npc', npc);
  npcs.push(npc);
  return npc;
}

function dispensaNPC(npc, fala) {
  npc.fala = fala;
  npc.tSair = 1.8;
}

function clicaNPC(npc) {
  const t = npc.tarefa;
  if (t.tipo !== 'pilha' || t.feita) return;
  if (!mao) { aviso('Você não tem pilha na mão. Pegue no carregador (parede da direita).'); erroSom(); return; }
  const m = mics[t.mic];
  m.bateria = mao.carga;
  if (mao.carga < 60) aviso(`Essa pilha só tinha ${Math.round(mao.carga)}%... vai acabar logo.`);
  mao = null;
  t.entregue = true;
}

const _cab = new THREE.Vector3();
atualizacoes.push(dt => {
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i], g = n.grupo;
    if (n.tSair > 0) { n.tSair -= dt; if (n.tSair <= 0) n.saindo = true; }
    const alvoZ = n.saindo ? -5.5 : n.vaga.z;
    const dz = alvoZ - g.position.z;
    const passo = 1.6 * dt;
    if (Math.abs(dz) > 0.01) {
      g.position.z += Math.sign(dz) * Math.min(Math.abs(dz), passo);
      g.position.y = Math.abs(Math.sin(performance.now() / 120)) * 0.04;
      g.rotation.y = n.saindo ? Math.PI : 0;
    } else {
      g.position.y = 0;
      if (!n.saindo) n.chegou = true;
    }
    if (n.saindo && Math.abs(dz) <= 0.01) {
      scene.remove(g);
      n.balao.remove();
      clicaveis.splice(clicaveis.indexOf(g), 1);
      if (n.vaga.npc === n) n.vaga.npc = null;
      npcs.splice(i, 1);
      continue;
    }
    if (n.saindo && n.vaga.npc === n && g.position.z < -3) n.vaga.npc = null;

    // balão de fala
    const mostra = n.chegou && !n.saindo && passos === 0 && Math.abs(alvo - atual) < 0.05 && !telaAberta;
    n.balao.style.display = mostra ? 'block' : 'none';
    if (mostra) {
      _cab.set(g.position.x, 1.95, g.position.z);
      const p = naTela(_cab);
      n.balao.style.left = p.x + 'px'; n.balao.style.top = p.y + 'px';
      let txt = n.fala || n.tarefa.texto;
      if (!n.fala && n.tarefa.tipo === 'pilha' && mao) txt += '<i>👉 Clique em mim pra entregar a pilha</i>';
      n.balao.innerHTML = `<b>${n.pessoa.nome}</b>${txt}`;
    }
  }
});
