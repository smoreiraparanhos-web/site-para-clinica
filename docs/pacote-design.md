# Design da versão 3: Remanso

**Ideia:** a água não apaga o que se sente, ela se acalma. A página começa agitada, mergulha até o fundo nos serviços, respira e volta à superfície para conhecer a equipe.

**Cores:** lilás e azul da borboleta, com o pêssego do amanhecer. Ameixa para textos e botões.

**Cada parte tem um formato:**

| Parte | Formato | Por quê |
|---|---|---|
| Abertura | título refletido na água, que reage ao toque | o visitante participa antes de ler |
| A clínica | carta que se desdobra | é um convite, não um texto institucional |
| Para quem | rio que troca de margem | as fases da vida são um percurso |
| Serviços | camadas cada vez mais fundas | a pessoa se reconhece na frase, depois lê o nome técnico |
| Equipe | uma tela por profissional, com um sol próprio | destaque máximo; o sol é a moldura da foto |
| Livros | estante em que se escolhe o livro | leitura é parte do cuidado da clínica |
| Como começar | pedras para atravessar | mostra passos sem numerar |
| Dúvidas | conversa em balões | lembra o WhatsApp, onde o contato acontece |

**Cuidado com palavras:** evitar "fundo do poço", "afogar" e afins. O tema é água calma.

---

> Registro do projeto da versão 1 (abertura controlada pela rolagem, com fotos). A versão atual, 2, tem abertura automática e está sem fotos.

# Pacote de design: Acolher Psicologia e Saúde

## 1. Premissa
"Chegar." A pessoa não precisa saber o que dizer nem como começar. A janela que se abre é o primeiro passo, e cada seção diminui o peso desse passo.

Chamada única: **Conversar pelo WhatsApp** (51 99890-0520).

## 2. Paleta (a ajustar com o quadro final do vídeo)
--canvas #F4EDF2 · --panel #FBF7FA · --accent #6E3A74 (ameixa, para botão com texto claro) · --lilac #CFA2D1 (marca) · --sky #A9D4E6 (asa da borboleta) · --honey #D9A65E (a luz da fresta, só detalhes) · --ink #2E2230 · --ink-soft #5E4C62

Desvio consciente: fundo claro. Ele sai do lilás da própria marca, não do creme genérico.

## 3. Tipografia
- Display: Fraunces (300 e 400, itálico 300). Curvas macias, calor sem infantilizar.
- Corpo: Figtree (400, 500, 600).
- Assinatura da marca: Alex Brush, só na palavra "Acolher", como no logo.

## 4. Faixas da abertura
| Faixa | Trecho | Vídeo | Texto (literal) | Entrada |
|---|---|---|---|---|
| 1 | 0.00 a 0.24 | cortinas fechadas | "Você não precisa saber o que dizer." / "Só precisa chegar." | palavras sobem devagar |
| 2 | 0.30 a 0.52 | a fresta se abre | "Aqui ninguém vai julgar o que você sente." | metades que se abrem |
| 3 | 0.58 a 0.76 | atravessando o tecido | "No seu tempo. Uma conversa de cada vez." | do desfocado ao nítido |
| 4 | 0.82 a 1.00 | luz calma | "Um espaço de acolhimento." / "Psicologia para todas as idades, presencial ou on-line, em Eldorado do Sul." / [Conversar pelo WhatsApp] | chegada em três tempos |

## 5. Abertura estática (celular e movimento reduzido)
"Você não precisa saber o que dizer. Só precisa chegar." / "Psicologia para todas as idades, presencial ou on-line, em Eldorado do Sul." / [Conversar pelo WhatsApp]

## 6. Seções
1. **Sobre:** "Somos uma clínica dedicada ao desenvolvimento humano, ao autoconhecimento e à arte de viver bem." Propósito e compromisso, com o texto da própria clínica.
2. **Para quem:** crianças, adolescentes, adultos, idosos. Aba interativa com textos curtos.
3. **Serviços:** psicoterapia, avaliação psicológica, psicologia infantil, psicopedagogia, neuropsicopedagogia, apoio a mães de crianças autistas (confirmar), apoio em crises e desastres.
4. **Momento interativo "Respire antes de começar":** segurar o botão; a borboleta abre as asas enquanto a pessoa inspira; ao completar, aparece "Pronto. Você já começou a cuidar de si."
5. **Equipe:** Sabrina Cruz (Psicóloga, CRP 07/13456), Tatiana Quintana (Psicóloga, CRP a informar), Rosaura Vargas (Neuropsicopedagoga).
6. **Como começa:** 1 Você manda uma mensagem. 2 A equipe combina um horário. 3 A primeira conversa, no seu ritmo.
7. **Perguntas:** não sei o que falar; vão me julgar; terapia é só para casos graves; atendem on-line; atendem crianças.
8. **Leituras da Acolher:** os livros que a clínica indica (só título e autor, sem capas).
9. **Contato:** WhatsApp, endereço (Av. Getúlio Vargas, 333, salas 01 e 06, Eldorado do Sul, RS), Instagram @acolherpsi520. Sem formulário: nenhum dado de saúde passa pelo site.

Rodapé: nomes, CRP, e aviso de urgência com o CVV 188.

Sem depoimentos de pacientes e sem avaliações do Google.

## 7. Vetores
Borboleta da marca (duas asas, lilás e azul) redesenhada em SVG; linha contínua da mão que se desenha ao rolar; poeira de luz em nível de sussurro.

## 8. Engenharia
HTML, CSS e JS puros. Vídeo em Blob, lerp por tempo, seeks controlados, escritas no DOM só quando mudam, cinco portões da abertura estática, completo sem vídeo, teclado, contraste AA, movimento reduzido.

## 9. Portão de texto
Todo texto acima entra literal. Sem travessões, sem palavras de marketing vazio, sem avisos de demonstração.
