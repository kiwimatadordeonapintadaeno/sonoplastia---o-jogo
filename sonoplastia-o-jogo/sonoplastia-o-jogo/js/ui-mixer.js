// ================= Mesa de som (canais) =================
const niveis = { pulpito: 60, mic1: 60, mic2: 60, pc: 60 };
const CANAIS = [['pulpito', 'Púlpito'], ['mic1', 'Mic 1'], ['mic2', 'Mic 2'], ['pc', 'Computador']];
const elMixer = document.getElementById('mixer');
elMixer.innerHTML = `
  <div class="janela mesa">
    <div class="barra"><b>🎚️ Mesa de som</b><button class="fechar" data-fechar>✕</button></div>
    <p class="dica">Acima de 70 dá microfonia. Abaixo de 30 o povo não ouve.</p>
    <div class="canais">
      ${CANAIS.map(([id, nome]) => `
        <div class="canal" data-c="${id}">
          <span class="nome">${nome}</span>
          <span class="valor"></span>
          <input type="range" min="0" max="100" orient="vertical" data-c="${id}">
          <span class="bat"></span>
        </div>`).join('')}
    </div>
  </div>`;

elMixer.addEventListener('input', e => {
  const c = e.target.dataset.c;
  if (c) { niveis[c] = +e.target.value; atualizaMixerUI(true); }
});
elMixer.addEventListener('click', e => {
  if (e.target === elMixer || e.target.closest('[data-fechar]')) fechaTelas();
});

function atualizaMixerUI(doUsuario) {
  CANAIS.forEach(([id]) => {
    const el = elMixer.querySelector(`.canal[data-c="${id}"]`);
    const input = el.querySelector('input');
    if (!doUsuario) input.value = niveis[id];
    el.querySelector('.valor').textContent = Math.round(niveis[id]);
    el.classList.toggle('microfonia', !!(microfonia && microfonia.canal === id));
    el.classList.toggle('baixo', niveis[id] < 30);
  });
  atualizaMixerBat();
}
function atualizaMixerBat() {
  mics.forEach((m, i) => {
    const el = elMixer.querySelector(`.canal[data-c="mic${i + 1}"] .bat`);
    el.textContent = m.bateria <= 0 ? '🔋 SEM PILHA' : `🔋 ${Math.round(m.bateria)}%`;
    el.classList.toggle('fraca', m.bateria < 20);
  });
}
