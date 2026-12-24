# Serra dos Enigmas

Jogos de lógica para crianças a partir dos 7 anos. Site estático em `site/`, módulos ES nativos, sem build e sem dependências.

## Comandos
- `npm start`: servidor local em http://localhost:8000
- `npm test`: testes (Node 22+)

## Regras
- Todos os textos em português de Portugal, tratando a criança por «tu», com frases curtas.
- Nunca castigar: sem vidas, sem temporizador, sem perder progresso por falhar dias.
- As dicas orientam o raciocínio antes de revelar qualquer parte da solução. A mensagem de vitória explica a regra.
- Cada puzzle tem uma única resposta certa, verificada por teste.
- Tudo o que é aleatório num puzzle usa o `r` recebido, nunca `Math.random()`: a mesma data dá o mesmo desafio.
- A cor nunca é a única pista. Alvos de toque com 44 px ou mais. Testar a 360 px de largura.
- Dados pessoais da criança nunca entram no repositório.
- As chaves guardadas (`serra` no localStorage, ids dos jogos) não mudam: há progresso gravado com elas.

## Estrutura
- `site/js/jogos/`: um ficheiro por jogo; `indice.js` é a lista
- `site/js/jogar.js`: ecrã de jogo, erros, dicas, níveis; `casa.js`: mapa; `pais.js`: área dos pais
- `site/js/calendario.js`: que jogos saem em cada dia; `progresso.js`: gravação, exportar e juntar
- `site/sw.js`: funcionamento offline

## Juntar um jogo
1. Criar `site/js/jogos/<nome>.js` com `export default { id, nome, resumo, treina, cor, icone, gera, desenha }`.
2. `gera(r, nivel)` devolve o puzzle. Níveis 1 a 3, e também 4 (arca da semana) se tiver `desenha`.
3. Escolha múltipla, sem `desenha`: devolver `{ ask, st, o, a, h, why }` (pergunta, HTML do enunciado, opções, índice certo, dica, explicação). São 3 rondas por série.
4. Tabuleiro próprio: `desenha(el, puzzle, api)` desenha em `el`, usa `api.say`, `api.fail`, `api.win`, `api.done`, e devolve a função da dica.
5. Acrescentar a `indice.js` e à lista `BASE` de `sw.js`.
6. Escrever um teste que prove que a solução é única, em vários níveis e sementes.

Juntar um jogo altera o sorteio dos desafios diários; é esperado.
