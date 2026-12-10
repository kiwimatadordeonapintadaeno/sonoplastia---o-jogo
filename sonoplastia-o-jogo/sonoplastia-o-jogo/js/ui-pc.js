// ================= Tela do computador (telão + playbacks) =================
const elPC = document.getElementById('pc');
elPC.innerHTML = `
  <div class="janela">
    <div class="barra"><b>🖥️ ProjetaCulto</b><button class="fechar" data-fechar>✕</button></div>
    <div class="cols">
      <section>
        <h3>Telão</h3>
        <div class="lista">${SLIDES.map(s => `<button data-slide="${s.id}">${s.nome}</button>`).join('')}</div>
        <p class="status" id="pcTelao"></p>
      </section>
      <section>
        <h3>Playback · Hinário Adventista</h3>
        <div class="lista">${HINOS.map(h => `<button data-hino="${h.id}">▶ ${h.numero ? h.numero + ' – ' : ''}${h.titulo}</button>`).join('')}</div>
        <button class="parar" data-parar>■ Parar música</button>
        <p class="status" id="pcTocando"></p>
      </section>
    </div>
  </div>`;

elPC.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) { if (e.target === elPC) fechaTelas(); return; }
  if ('fechar' in b.dataset) fechaTelas();
  else if (b.dataset.slide) { projeta(b.dataset.slide); bip(660, 0.05, 0.1, 'sine'); }
  else if (b.dataset.hino) tocaPlayback(b.dataset.hino);
  else if ('parar' in b.dataset) paraPlayback();
});

function atualizaPCUI() {
  elPC.querySelectorAll('[data-slide]').forEach(b => b.classList.toggle('ativo', b.dataset.slide === telaoAtual));
  elPC.querySelectorAll('[data-hino]').forEach(b => b.classList.toggle('ativo', b.dataset.hino === tocando));
  document.getElementById('pcTelao').textContent = 'No telão: ' + slidePorId(telaoAtual).nome;
  const h = HINOS.find(x => x.id === tocando);
  document.getElementById('pcTocando').textContent = 'Tocando: ' + (h ? h.titulo : 'nada');
}
atualizaPCUI();
