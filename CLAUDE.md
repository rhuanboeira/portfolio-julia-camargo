# Portfólio Júlia Camargo

Landing page estática (HTML, CSS e módulos ES), publicada na Vercel. Objetivo: gerar contato de clientes. Este repositório é público: nada de dado pessoal, preço interno ou chave aqui.

## Onde mexer

- `index.html`: conteúdo e dados estruturados (SEO). `style.css`: estilos.
- `js/main.js` carrega `js/core`, `js/motion` (GSAP) e `js/ui`. `js/vendor` é de terceiros: não edite.
- `script.js` e `portfolio.teste.js` são da versão antiga; a página não os carrega.

## Regras

- O contato (WhatsApp, Instagram) tem que funcionar mesmo se as animações falharem.
- Respeite `prefers-reduced-motion`. Imagem nova entra comprimida e com `alt`.
- Mudou endereço ou seção? Confira `sitemap.xml` e `robots.txt`.
- Um push na `main` pode publicar o site: trabalhe em branch e peça aprovação.

## Antes de dizer que terminou

Rode `npm test` e siga a skill `verify`.
