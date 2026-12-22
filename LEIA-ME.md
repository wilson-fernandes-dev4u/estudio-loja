# Estúdio Loja

Gera imagens para App Store e Google Play. Roda no navegador, sem instalar nada.

## Como usar
1. Abra `index.html` no Chrome ou Edge (dois cliques).
2. Escolha a loja e o tamanho no topo.
3. Escolha um modelo pronto à esquerda.
4. Clique em "Enviar capturas" (pode selecionar várias de uma vez).
5. Escreva título e subtítulo de cada tela; arraste texto, aparelho e bolas.
6. "Pacote das lojas" gera um ZIP separado por loja e tamanho.

As capturas não são enviadas a nenhum servidor. O projeto é salvo sozinho no
navegador; use "Salvar projeto" para levar para outro computador.
Só as fontes vêm do Google Fonts (sem internet, usa as do computador).

## Colocar na internet
É um site estático: basta subir esta pasta em qualquer hospedagem estática.

## Mudar tamanhos ou criar modelos
Tudo em `js/data.js` (tamanhos, aparelhos, cores, modelos).

## Regras das lojas (conferidas em dez/2026)
- Apple: até 10 imagens, sem transparência. iPhone 6,3" obrigatório; iPad 13" se o app roda em iPad.
- iPhone Duo (aberto 2007×2853, fechado 1398×2034): obrigatório a partir de abril/2027 para apps feitos com o SDK do iOS 27.1.
- Google Play: celular de 2 a 8; tablet e Chromebook no mínimo 4; imagem de destaque 1024×500.
