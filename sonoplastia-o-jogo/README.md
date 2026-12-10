# Sonoplastia - O Jogo

Jogo 3D low poly em HTML (Three.js). O jogador fica na cabine de som da igreja e gira 90° com as setas:

- **Esquerda:** mesa do computador
- **Frente (início):** mesa de som e os bancos
- **Direita:** parede com janela

Teclado: setas ou A/D.

## Arquivos

- `index.html` — página, botões e estilo
- `js/base.js` — cena, câmera, luzes, texturas e funções de ajuda (`box`, `mat`, `janela`)
- `js/salao.js` — salão: bancos, janelas, teto, altar
- `js/mesa-som.js` — mesa de som, mixer e receptores
- `js/computador.js` — lado esquerdo: mesa do computador
- `js/parede.js` — lado direito: parede, janela, tomada, estante
- `js/giro.js` — controle do giro e loop do jogo
