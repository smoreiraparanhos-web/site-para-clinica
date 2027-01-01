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
| `assets/css/base.css` | fontes, cores, topo, menu e botões |
| `assets/css/agua.css` | palcos de água: abertura, equipe e contato |
| `assets/css/secoes.css` | carta, rio, mergulho, livros, pedras e dúvidas |
| `assets/js/agua.js` | água em WebGL que reflete os títulos e responde ao toque |
| `assets/js/cenas.js` | carta que se abre, rio, pedras e estante de livros |
| `assets/js/pagina.js` | menu, WhatsApp, dúvidas e pausa |
| `docs/` | registro das decisões de design |

HTML, CSS e JavaScript puros, sem instalação. As fontes tipográficas ficam no próprio projeto (licença SIL OFL).

## Ao mudar CSS ou JavaScript

Aumente o número em `?v=` de todos os arquivos no `index.html` (ex.: `3.1` para `3.2`).
Sem isso, quem já visitou o site pode ver a página nova com os estilos antigos.

## Fotos da equipe

O sol atrás de cada nome é a moldura da foto. Coloque uma imagem quadrada dentro do `.disco`, no `index.html`:

```html
<img src="assets/img/equipe-sabrina.webp" width="800" height="800" loading="lazy" alt="Sabrina Souza da Cruz, psicóloga">
```

Ela preenche o sol e aparece refletida na água, sem mexer no código.

## Livros

As capas do site são desenhos próprios, não as capas das editoras. Cada livro é um `<li class="livro">` no `index.html`.
Antes de vender: definir preço e estoque e confirmar com o CRP se a clínica pode vender a pacientes.

## Antes de virar o site oficial

- CRP de Tatiana Quintana e registro de Rosaura Vargas.
- Confirmar o apoio a mães de crianças autistas e os textos dos serviços e das dúvidas.
- Confirmar se a avaliação do Google pode ser exibida.
- Trazer as especialidades, o blog e a biografia do site atual.
- Retirar o `noindex` e atualizar `og:url` e `og:image`.
