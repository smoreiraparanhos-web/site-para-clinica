# Acolher Psicologia e Saúde: prévia do novo site

Prévia para aprovação da clínica. O site oficial continua em acolherpsicologia.com.br.
Enquanto for prévia, a página pede aos buscadores para não indexá-la (`noindex` no `index.html`).

## Como ver no computador

```bash
python -m http.server
```

Depois abra `http://localhost:8000`.

## Publicar a prévia (GitHub Pages)

Settings, Pages, "Deploy from a branch", branch `main`, pasta `/ (root)`.

## Estrutura

| Caminho | O que é |
|---|---|
| `index.html` | conteúdo da página |
| `assets/css/base.css` | cores, fontes, topo, menu e botões |
| `assets/css/abertura.css` | abertura em vídeo |
| `assets/css/secoes.css` | seções e animações |
| `assets/css/celular.css`, `assets/js/celular.js` | celular: alinhamento, trilha da borboleta, faixas, dúvidas |
| `assets/js/abertura.js` | vídeo automático |
| `assets/js/pagina.js` | entradas, menu, WhatsApp e pausa |
| `docs/` | registro das decisões de design |
| `fontes/` | vídeo original, para gerar novas versões |

HTML, CSS e JavaScript puros, sem instalação. As fontes tipográficas ficam no próprio projeto (licença SIL OFL).

## Antes de virar o site oficial

- CRP de Tatiana Quintana e registro de Rosaura Vargas.
- Confirmar o apoio a mães de crianças autistas e os textos dos serviços e das dúvidas.
- Confirmar se a avaliação do Google pode ser exibida.
- Trazer as especialidades, o blog e a biografia do site atual.
- Retirar o `noindex` e atualizar `og:url` e `og:image`.
