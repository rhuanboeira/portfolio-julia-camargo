---
name: verify
description: Verifica o portfólio depois de mudar texto, estilo, animação, imagem ou SEO, antes de dizer que terminou ou de pedir aprovação.
---

1. Rode `npm test`. Precisa passar inteiro.
2. Sirva a pasta (`python3 -m http.server`) e abra em 390 px e em 1440 px:
   - role até o fim e confira que nenhuma seção fica invisível esperando animação;
   - teste menu, perguntas frequentes e modal de vídeo;
   - confira o destino dos links de WhatsApp e Instagram, sem enviar mensagem;
   - confira que não há rolagem lateral nem erro no console.
3. Mudou SEO? Valide o JSON do bloco `application/ld+json` e confira título e descrição.
4. Mostre um print do antes e do depois quando a mudança for visual.
