// ================= Giro (só 3 lados) + loop principal =================
// passos: +1 = computador (esquerda), 0 = bancos, -1 = parede (direita)
let passos = 0, alvo = 0, atual = 0;
const btnEsq = document.getElementById('esq'), btnDir = document.getElementById('dir');
function atualizaSetas() {
  const bloqueado = estado !== 'jogando' || telaAberta;
  btnEsq.classList.toggle('off', bloqueado || passos >= 1);
  btnDir.classList.toggle('off', bloqueado || passos <= -1);
}
function girar(lado) {
  if (estado !== 'jogando' || telaAberta) return;
  const novo = passos + lado;
  if (novo > 1 || novo < -1) return;
  passos = novo;
  alvo = passos * Math.PI / 2;
  atualizaSetas();
}
btnEsq.addEventListener('click', () => girar(1));
btnDir.addEventListener('click', () => girar(-1));
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a') girar(1);
  if (e.key === 'ArrowRight' || e.key === 'd') girar(-1);
});
atualizaSetas();

addEventListener('resize', ajustaCamera);

const relogio = new THREE.Clock();
function loop() {
  const dt = Math.min(relogio.getDelta(), 0.05);
  atual += (alvo - atual) * (1 - Math.exp(-dt * 10));
  if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
  camera.rotation.y = atual;
  camera.updateMatrixWorld();
  if (estado === 'jogando') atualizacoes.forEach(f => f(dt));
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
loop();
