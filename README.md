# BluetoothMouseFix — Site de Apresentação

Site estático, interativo e 3D para o aplicativo **BluetoothMouseFix** — By Douglas Felipe Dev.

## Estrutura
```
index.html
assets/
  css/style.css
  js/scene3d.js      (cenas Three.js: núcleo Bluetooth, demonstração, construtor 3D)
  js/main.js         (scroll GSAP, interações, FAQ, galeria, contagem infinita)
  vendor/            (three.min.js, gsap.min.js, ScrollTrigger.min.js — locais, sem CDN)
  img/               (capturas reais do aplicativo + ícone oficial)
.nojekyll
```
Não exige backend, build ou conexão com a internet para carregar as bibliotecas.

## Publicar no GitHub Pages
1. Crie um repositório (ex.: `bluetoothmousefix`).
2. Copie **todo o conteúdo** desta pasta para a raiz do repositório.
3. `git add . && git commit -m "Site oficial BluetoothMouseFix" && git push`.
4. Em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch** → `main` / `/ (root)` → Save.
5. O site ficará em `https://<seu-usuario>.github.io/<repositorio>/`.

Para testar localmente: abra `index.html` no navegador ou rode `python -m http.server 8000` nesta pasta e acesse `http://localhost:8000`.

## Link oficial de lançamento
https://linktr.ee/douglasfelipe.dev?utm_source=linktree_profile_share&ltsid=97bc90b8-e83f-440c-8bfb-11002a705a43

## Privacidade
As capturas de tela foram sanitizadas: não contêm endereço Bluetooth, prefixo, nome de usuário, caminho com letra de unidade, build específica nem horários reais do computador. Os dados exibidos são fictícios (`AA:BB:CC:DD:EE:FF`, `AABBCCDD`, `%LOCALAPPDATA%`).
