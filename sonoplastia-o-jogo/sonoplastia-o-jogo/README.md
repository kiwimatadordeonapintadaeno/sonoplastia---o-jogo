# Sonoplastia - O Jogo

Jogo 3D low poly em HTML (Three.js), estilo FNAF, na cabine de som de uma igreja.
Sobreviva das 20:00 às 22:30 sem esgotar a paciência da igreja.

- **Esquerda:** computador (telão e playbacks do Hinário Adventista)
- **Frente (início):** mesa de som, bancos, telão e as pessoas que vêm pedir coisas
- **Direita:** carregador de pilhas (tire antes de explodir!)

Teclado: setas ou A/D. Esc fecha as telas.

## Arquivos

- `index.html`: página, HUD, telas e estilo
- `js/base.js`: cena, câmera, luzes, texturas e funções de ajuda (`box`, `mat`, `janela`, `clicavel`)
- `js/audio.js`: sons gerados na hora (bipes, explosão, microfonia, playbacks)
- `js/salao.js`: salão (bancos, janelas, teto, altar)
- `js/telao.js`: telão, lista de hinos e slides
- `js/mesa-som.js`: mesa de som, mixer e receptores dos microfones
- `js/computador.js`: lado esquerdo (mesa do computador e tela do monitor)
- `js/parede.js`: lado direito (parede, janela, tomada, estante)
- `js/pilhas.js`: carregador, caixa de pilhas e bateria dos microfones
- `js/npc.js`: pessoas que vêm até a cabine
- `js/ui-pc.js`: tela do computador
- `js/ui-mixer.js`: tela da mesa de som (canais)
- `js/jogo.js`: relógio, programação do culto, pedidos, paciência, início e fim
- `js/giro.js`: giro da câmera e loop principal
