// ================= Telão + hinos =================
// Hinos do Hinário Adventista usados no jogo (dá pra adicionar o número em "numero")
const HINOS = [
  { id: 'h1', numero: '', titulo: 'Grandioso És Tu', base: 196.0, bpm: 76 },
  { id: 'h2', numero: '', titulo: 'Castelo Forte', base: 220.0, bpm: 88 },
  { id: 'h3', numero: '', titulo: 'Mais Perto Quero Estar', base: 174.6, bpm: 66 },
  { id: 'h4', numero: '', titulo: 'Sou Feliz com Jesus', base: 246.9, bpm: 92 },
  { id: 'h5', numero: '', titulo: 'Tu És Fiel, Senhor', base: 207.7, bpm: 72 },
  { id: 'h6', numero: '', titulo: 'Santo! Santo! Santo!', base: 233.1, bpm: 70 },
];
const SLIDES = [
  { id: 'preta', nome: 'Tela preta' },
  { id: 'avisos', nome: 'Avisos' },
  { id: 'oracao', nome: 'Oração' },
  { id: 'leitura', nome: 'Leitura bíblica' },
  { id: 'sermao', nome: 'Sermão' },
  ...HINOS.map(h => ({ id: h.id, nome: 'Hino: ' + h.titulo, hino: h })),
];
const slidePorId = id => SLIDES.find(s => s.id === id);

function desenhaSlide(g, w, h, id) {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  if (id === 'preta') return;
  const s = slidePorId(id);
  const temas = { avisos: ['#1d3b6b', '#0e1d38'], oracao: ['#3b2a5c', '#1a1230'], leitura: ['#5c3b1d', '#2e1d0e'], sermao: ['#1d5c4a', '#0e2e25'] };
  const [c1, c2] = temas[id] || ['#14324f', '#07121f'];
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, c1); grad.addColorStop(1, c2);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  let topo = '', titulo = '', sub = '';
  if (s.hino) { topo = 'HINÁRIO ADVENTISTA' + (s.hino.numero ? ' · Nº ' + s.hino.numero : ''); titulo = s.hino.titulo; sub = '♪ Cantemos juntos ♪'; }
  else if (id === 'avisos') { topo = 'AVISOS DA SEMANA'; titulo = 'Bem-vindos!'; sub = 'Culto jovem no sábado à tarde · Escola Sabatina às 9h'; }
  else if (id === 'oracao') { titulo = 'Momento de Oração'; sub = 'Vamos orar'; }
  else if (id === 'leitura') { topo = 'LEITURA BÍBLICA'; titulo = 'Salmo 23'; sub = 'Acompanhe na sua Bíblia'; }
  else if (id === 'sermao') { topo = 'MENSAGEM'; titulo = 'Sermão'; sub = 'Pastor Elias'; }
  const f = w / 1024;
  g.textAlign = 'center'; g.fillStyle = '#fff';
  g.globalAlpha = 0.75; g.font = `600 ${30 * f}px system-ui`; g.fillText(topo, w / 2, h * 0.28);
  g.globalAlpha = 1;
  let tam = 88 * f;
  g.font = `800 ${tam}px system-ui`;
  while (g.measureText(titulo).width > w * 0.9) { tam -= 2; g.font = `800 ${tam}px system-ui`; }
  g.fillText(titulo, w / 2, h * 0.56);
  g.globalAlpha = 0.85; g.font = `400 ${32 * f}px system-ui`; g.fillText(sub, w / 2, h * 0.76, w * 0.9);
  g.globalAlpha = 1;
}

// telão na parede da frente, ao lado do altar
const telaoCanvas = document.createElement('canvas'); telaoCanvas.width = 1024; telaoCanvas.height = 576;
const telaoCtx = telaoCanvas.getContext('2d');
const telaoTex = new THREE.CanvasTexture(telaoCanvas);
box(3.4, 1.98, 0.05, PRETO, 3.2, 2.3, -15.87);
const telao = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: telaoTex }));
telao.position.set(3.2, 2.3, -15.84);
scene.add(telao);

let telaoAtual = 'preta';
function projeta(id) {
  telaoAtual = id;
  desenhaSlide(telaoCtx, 1024, 576, id);
  telaoTex.needsUpdate = true;
  aoMudarPC();
}
projeta('preta');
