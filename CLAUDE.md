# Serra dos Enigmas

Jogos de lógica e primeiras palavras de inglês para crianças a partir dos 7 anos. Site estático em `site/`, módulos ES nativos, sem build. A única dependência externa é o Firebase (login Google e progresso na conta), carregado do CDN da Google só depois de o ecrã estar pronto.

O que a aplicação faz está em `docs/funcional.md`; como está construída, em `docs/tecnica.md`. Ao mudar um comportamento, atualiza-os também.

## Comandos
- `npm start`: servidor local em http://localhost:8000
- `npm test`: testes (Node 22+)
- `cd firebase && npm ci && npm test`: regras de acesso e ligação ao Firebase, no emulador (Java 21+)

## Regras
- Todos os textos em português de Portugal, tratando a criança por «tu», com frases curtas.
- Nunca castigar: sem vidas, sem temporizador, sem perder progresso por falhar dias.
- A arca da semana abre com 20 dos 28 desafios, em quaisquer dias dessa semana. Se já foi começada, fica aberta.
- As dicas orientam o raciocínio antes de revelar qualquer parte da solução. A mensagem de vitória explica a regra.
- Cada puzzle tem uma única resposta certa, verificada por teste.
- Tudo o que é aleatório num puzzle usa o `r` recebido, nunca `Math.random()`: a mesma data dá o mesmo desafio.
- A cor nunca é a única pista. Alvos de toque com 44 px ou mais. Testar a 360 px de largura.
- Dados pessoais da criança nunca entram no repositório. É público: nada de emails, nomes ou identificadores de contas, nem em testes (usa `crianca@exemplo.pt`).
- O aparelho manda e a conta segue-o: nenhum jogo espera pela rede, e a criança não vê avisos de rede, tempo de jogo nem perdas.
- Quem joga sem conta (`papel: 'local'`) não envia nem regista nada: sem `sinc` nem `reg`.
- As chaves guardadas (`serra`, `serra-ingles`, `serra-conta`, `serra-fila`, `serra-rascunho` e `serra-copia` no localStorage, ids dos jogos, das lições e das palavras) não mudam: há progresso gravado com elas.
- Mudar o que se grava na conta obriga a mudar `firebase/firestore.rules`, os seus testes e as regras na consola do Firebase, antes de publicar.

- No inglês, a palavra ouve-se antes de se ler, e as perguntas não mostram inglês escrito, nem no `aria-label`.
- Nenhum som entra em `site/sons/` sem ser ouvido e aprovado por uma pessoa.

## Estrutura
- `site/js/mundo.js`: primeiro ecrã, a escolha entre Jogos e Inglês
- `site/js/jogos/`: um ficheiro por jogo; `indice.js` é a lista
- `site/js/jogar.js`: ecrã de jogo, erros, dicas, níveis; `casa.js`: mapa; `pais.js`: área dos pais
- `site/js/calendario.js`: que jogos saem em cada dia; `progresso.js`: gravação, exportar e juntar
- `site/js/app.js`: arranque, escolha do ecrã e sincronização; `entrada.js`: login; `conta.js`: que conta está no aparelho
- `site/js/nuvem.js`: único ficheiro que fala com o Firebase; `sincroniza.js`: junta aparelho e conta; `firebase-config.js`: versão e configuração pública
- `site/js/registo.js`: acompanha a série em jogo; `series.js`: o registo; `relogio.js`: tempo ativo; `fila.js`: registos por enviar
- `site/js/painel.js`: ecrã do pai; `indicadores.js`: as contas, puras e testadas
- `site/js/ingles/`: módulo do inglês. `conteudo.js`: temas, lições e palavras; `perguntas.js`: passos e revisão; `licao.js`: a lição, sem ecrã; `ecra.js`: caminho e lição no ecrã; `progresso.js`: gravação e força das palavras; `som.js`: leitor; `sons.js`: ficheiros aprovados; `desenhos.js`: palavras e cenas
- `ferramentas/sons/`: cria e aprova os sons, só no computador; ver o README da pasta
- `site/sw.js`: funcionamento offline. O site abre da cache da última versão instalada por inteiro, e a nova aparece na abertura seguinte. O `deploy.yml` troca `PUBLICACAO` de `'dev'` pelo commit; em desenvolvimento o `sw.js` não intervém. Ao mudar a `VERSAO` do Firebase, muda-a também aqui
- `firebase/`: regras de acesso e testes, com npm próprio; `docs/firebase-guia.md`: o que se faz na consola

## Juntar uma lição de inglês
1. Acrescentá-la em `conteudo.js`, no fim de um tema ou num tema novo: quatro palavras e duas frases, só com palavras já dadas. Palavras com desenhos ou sons parecidos entram em `CONFUNDEM`.
2. Desenhar as palavras novas em `desenhos.js`.
3. Criar e aprovar os sons com `ferramentas/sons/`, que atualiza `sons.js` e a lista `SONS` de `sw.js`.
4. `npm test` confirma que não falta nada e que cada pergunta tem uma só resposta certa.

## Juntar um módulo
Precisa de `novo`, `valida`, `junta` e `substitui`, de uma chave própria, de entrar em `ligaConta` (`app.js`), na Área dos pais e no painel, e das regras de acesso (`modulo` e `dadosValidos`).

## Juntar um jogo
1. Criar `site/js/jogos/<nome>.js` com `export default { id, nome, resumo, treina, cor, icone, gera, desenha }`.
2. `gera(r, nivel)` devolve o puzzle. Níveis 1 a 3, e também 4 (arca da semana) se tiver `desenha`.
3. Escolha múltipla, sem `desenha`: devolver `{ ask, st, o, a, h, why }` (pergunta, HTML do enunciado, opções, índice certo, dica, explicação). São 3 rondas por série.
4. Tabuleiro próprio: `desenha(el, puzzle, api)` desenha em `el`, usa `api.say`, `api.fail`, `api.win`, `api.done`, e devolve a função da dica.
5. Acrescentar a `indice.js` e à lista `BASE` de `sw.js`.
6. Escrever um teste que prove que a solução é única, em vários níveis e sementes.

Juntar um jogo altera o sorteio dos desafios diários; é esperado.
