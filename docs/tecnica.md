# Documentação técnica

Como a Serra dos Enigmas está construída e porquê. O que ela faz está na [documentação funcional](funcional.md). As regras do código e os passos para juntar jogos, lições ou módulos estão em [CLAUDE.md](../CLAUDE.md).

- [Visão geral](#visão-geral)
- [Correr e testar](#correr-e-testar)
- [Organização do código](#organização-do-código)
- [Arranque e ecrãs](#arranque-e-ecrãs)
- [Jogos](#jogos)
- [Inglês](#inglês)
- [Dados no aparelho](#dados-no-aparelho)
- [Conta e sincronização](#conta-e-sincronização)
- [Registo de atividade](#registo-de-atividade)
- [Funcionamento sem internet](#funcionamento-sem-internet)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Testes](#testes)
- [Publicação](#publicação)
- [Limites conhecidos](#limites-conhecidos)

## Visão geral

É um site estático em `site/`, com módulos ES nativos. Não tem compilação, framework nem servidor próprio. A única dependência externa é o Firebase (login Google e Firestore), pedido ao CDN da Google.

```mermaid
flowchart LR
  subgraph Aparelho
    UI[Ecrãs] --> P[Progresso<br>localStorage]
    UI --> R[Registo] --> F[Fila<br>localStorage]
    P <--> S[Sincronização]
    F --> S
    SW[Service worker<br>cache] --> UI
  end
  S <--> N[nuvem.js] <--> FB[(Firebase<br>Auth e Firestore)]
  GH[GitHub Pages] --> SW
```

Três decisões explicam quase tudo o resto:

1. **O aparelho manda e a conta segue-o.** Lê-se e grava-se no `localStorage`; a rede nunca bloqueia um jogo.
2. **O progresso junta-se, não se substitui.** Cada módulo tem uma função `junta(a, b)`, e uma limpeza é um dado com hora, não uma ausência.
3. **O que é aleatório num puzzle vem de uma semente.** A mesma data dá o mesmo desafio, e os testes podem provar que a solução é única.

## Correr e testar

Precisa de Node 22 ou mais recente e, para `npm start`, de Python 3 disponível como `python3`.

```sh
npm start    # http://localhost:8000
npm test     # testes do site, sem instalar nada
```

As regras de acesso testam-se no emulador do Firebase, que precisa de Java 21 ou mais recente:

```sh
cd firebase
npm ci
npm test
```

Em desenvolvimento o service worker não guarda nem serve nada, por isso basta recarregar a página.

## Organização do código

| Onde | O quê |
|---|---|
| `site/js/app.js` | Arranque, escolha do ecrã, sincronização |
| `site/js/mundo.js`, `casa.js`, `jogar.js` | Escolha do módulo, mapa dos jogos, ecrã de jogo |
| `site/js/jogos/` | Um ficheiro por jogo; `indice.js` é a lista |
| `site/js/ingles/` | Todo o módulo do inglês |
| `site/js/calendario.js`, `acaso.js` | Desafios de cada data, acaso com semente |
| `site/js/progresso.js` | Progresso dos jogos e código para mudar de aparelho |
| `site/js/nuvem.js`, `sincroniza.js` | Firebase, e junção do aparelho com a conta |
| `site/js/entrada.js`, `conta.js` | Login, e que conta está no aparelho |
| `site/js/registo.js`, `series.js`, `relogio.js`, `fila.js` | Registo de atividade |
| `site/js/pais.js`, `painel.js`, `indicadores.js` | Área dos pais, painel, contas do painel |
| `site/sw.js` | Funcionamento sem internet |
| `firebase/` | Regras de acesso e testes, com npm próprio |
| `ferramentas/sons/` | Criação e aprovação dos sons, só no computador |
| `testes/` | Testes do site |

As contas e as decisões ficam em módulos sem ecrã, para se poderem testar em Node: por exemplo `indicadores.js`, `sincroniza.js`, `relogio.js` e `ingles/licao.js`.

## Arranque e ecrãs

Todos os ecrãs são `<main>` em `index.html`; `ver(id)`, em `casa.js`, mostra um e esconde os outros. `ecra(conta)`, em `conta.js`, decide por onde se começa:

| Conta no aparelho | Ecrã | Sincroniza e regista? |
|---|---|---|
| Nenhuma | `entrada` | – |
| Sem conta (`papel: 'local'`) | `mundo` | Não |
| Criança | `mundo` | Sim |
| Pai, uso por escolher | `escolha` | – |
| Pai, aparelho da criança | `mundo` | Sim |
| Pai, painel | `painel` | Não: `experimenta()` impede que se grave |

O SDK do Firebase não faz parte do arranque: só é pedido em `nuvem.prepara()`.

## Jogos

Cada jogo exporta `{ id, nome, resumo, treina, cor, icone, gera, desenha }`.

- `gera(r, nivel)` cria o puzzle com o gerador `r` recebido, nunca com `Math.random()`.
- **Sem `desenha`**, é de escolha múltipla: Sequências, O Intruso, Quadro Mágico, A Balança e O Miradouro. São três rondas por série.
- **Com `desenha(el, puzzle, api)`**, tem tabuleiro próprio e uma ronda.

A semente junta a data (ou a semana), o jogo, o nível e a ronda. No treino livre, é ao acaso. `doDia(data)` escolhe dois jogos de cada tipo, sem repetir até a lista rodar; `daSemana(segunda)` escolhe três de tabuleiro para a arca.

Como o sorteio depende da lista, juntar um jogo muda os desafios das datas.

## Inglês

| Ficheiro | Papel |
|---|---|
| `conteudo.js` | Temas, lições, palavras, frases e pares que se confundem |
| `perguntas.js` | Passos de uma lição, opções erradas e revisão |
| `licao.js` | O andamento da lição: respostas, dicas e fim |
| `ecra.js` | O caminho e a lição no ecrã |
| `progresso.js` | Gravação, junção e força das palavras |
| `som.js`, `sons.js` | Leitor de sons e lista dos ficheiros aprovados |
| `desenhos.js` | Desenhos das palavras e das cenas |

**Força de uma palavra:** de 0 a 3. Sobe com uma resposta certa à primeira e sem dicas, no máximo uma vez por dia; desce ao errar; com dicas, fica igual. A revisão escolhe as mais fracas e, entre iguais, as que não aparecem há mais tempo.

**Sons:** 72 MP3 gerados com o Piper e aprovados de ouvido, um a um. O nome do ficheiro leva um resumo do conteúdo, por isso um som novo tem um nome novo. O leitor descarrega o ficheiro inteiro antes de tocar, porque o Safari pede partes do ficheiro, que a cache não sabe dar. O processo está no [README da ferramenta](../ferramentas/sons/README.md).

## Dados no aparelho

| Chave do `localStorage` | Conteúdo |
|---|---|
| `serra` | Progresso dos jogos |
| `serra-ingles` | Progresso do inglês |
| `serra-conta` | Que conta está no aparelho e para que uso |
| `serra-fila` | Registos por enviar |
| `serra-rascunho` | Série em curso, só enquanto a página está escondida |
| `serra-copia` | Progresso dos jogos anterior à primeira junção com a conta |

As chaves e os ids dos jogos, das lições e das palavras **não mudam**: há progresso gravado com eles.

```js
// serra
{ v: 1, t, r, nome, nt,
  jogos: { mir: { l, ok, lim, up, dn, t, seg, rec, max } },
  dias:  { '2026-12-24': [0, 2] },   // desafios feitos, de 0 a 3
  sem:   { '2026-12-21': 2 } }       // fechaduras abertas

// serra-ingles
{ v: 1, t, r,
  licoes:   { 'animais-1': { n, t } },
  palavras: { cat: { f, d, v, e, t } } }
```

`t` é a hora da última alteração e `r` a da última limpeza. O significado dos outros campos está no início de `progresso.js` de cada módulo.

Cada módulo tem as mesmas funções:

- `novo()` devolve um progresso vazio;
- `valida(x)` reconstrói o progresso só com o que reconhece, e serve para tudo o que vem de fora;
- `junta(a, b)` junta dois progressos. O que é anterior à limpeza mais recente sai; o resto fica;
- `substitui(p)` troca o progresso do aparelho pelo resultado de uma junção.

Antes de gravar, junta-se o que outro separador possa ter gravado entretanto.

O **código para mudar de aparelho** é o progresso dos jogos em JSON e base64, com o inglês no campo `ingles`, que as versões antigas ignoram.

## Conta e sincronização

### No Firestore

```
autorizados/{email}              { familia, papel: 'crianca' | 'pai' }
familias/{familia}/estado/{modulo}      { progresso, apagadoEm }
familias/{familia}/registos/{id}        um registo de atividade
```

Os módulos são `jogos` e `ingles`. As autorizações criam-se à mão, na consola.

### Como corre

`agoraSincroniza()` corre ao abrir, ao acabar uma série ou lição, ao voltar à página, quando a rede volta e ao abrir ou mudar algo na Área dos pais. Os módulos vão um a seguir ao outro, e uma falha num não impede o seguinte.

```mermaid
sequenceDiagram
  participant A as Aparelho
  participant S as sincroniza.js
  participant C as Conta
  S->>C: lê o progresso (transação)
  S->>S: junta(aparelho, conta)
  S->>C: grava, se mudou
  S->>A: volta a ler, junta e grava, se mudou
  S->>C: envia a fila de registos
  Note over A,C: repete, até 5 vezes, enquanto o aparelho mudar
```

- Nunca lança erros. O que falhar fica no aparelho para a vez seguinte.
- Um progresso que `valida` não reconhece, de uma versão mais nova, não é escrito por cima.
- O ecrã redesenha-se se chegou algo novo, mas nunca a meio de um jogo ou lição.
- Usa-se o Firestore «lite»: sem rede dá logo erro, em vez de ficar à espera.

### Apagar

«Apagar todo o progresso» limpa o aparelho com a hora em `r`, que se propaga pela junção. O histórico de registos fica. «Apagar tudo da conta» grava primeiro `apagadoEm` em cada módulo e só depois apaga os registos: se falhar a meio, os aparelhos já não voltam a enviar o antigo e pode repetir-se.

## Registo de atividade

Só existe com conta e no aparelho da criança. Há um registo por série ou lição:

```js
{ v: 1, modulo: 'jogos', dia: '2026-12-24', inicio, fim, ativo, completa,
  dados: { jogo, nivel, modo, erros, dicas } }   // no inglês: { licao, erros, dicas }
```

- `inicio` e `fim` são milissegundos; `ativo` são segundos.
- `modo` é `dia`, `sem` (arca) ou `tre` (treino). No «Treinar palavras», `licao` é `rever-1`.
- Entre dois toques contam-se no máximo dois minutos, e com a página escondida nenhum.
- Entrar e sair sem mexer não cria registo.
- Se a aplicação for fechada a meio, a abertura seguinte recupera o rascunho como desistência.
- Um registo só sai da fila depois de a conta o confirmar. O id é criado no aparelho, por isso repetir o envio não o duplica.

## Funcionamento sem internet

`sw.js` guarda cada publicação numa cache própria, `serra-<commit>`.

1. A versão nova instala-se por trás. Se faltar um ficheiro, não se instala e fica a anterior.
2. O site é servido sempre da cache, sem misturar versões. A nova aparece na abertura seguinte.
3. Os sons que já estão numa cache anterior são copiados, sem os descarregar outra vez.
4. Os ficheiros do Firebase também ficam guardados, mas a falta deles não impede a instalação.

Um ficheiro novo do site tem de entrar na lista `BASE` de `sw.js`; os sons entram em `SONS`. A versão do Firebase está em `sw.js` e em `firebase-config.js`, e um teste confirma que são iguais.

## Segurança e privacidade

O repositório e o site são públicos, incluindo a configuração do Firebase, que só identifica o projeto. Quem protege os dados são as regras em [`firestore.rules`](../firebase/firestore.rules):

| | Criança | Pai | Outros |
|---|---|---|---|
| A sua própria autorização | Lê | Lê | – |
| Progresso da família | Lê e grava | Lê e grava | – |
| Mudar `apagadoEm` | – | Sim | – |
| Registos | Cria | Cria, lê e apaga | – |

- É preciso um email verificado que exista em `autorizados`.
- Os campos e os limites de cada registo são validados. Um registo não se altera depois de criado.
- O que vem da conta passa por `valida` e nunca entra na página como HTML.
- Os avisos do SDK estão silenciados, porque trazem o email no caminho do documento.
- **Nunca entram no repositório** emails, nomes ou identificadores de contas, nem em testes: usa-se `crianca@exemplo.pt`.

As regras publicam-se à mão. Mudar o que se grava obriga a mudar as regras, os seus testes e a consola, **antes** de publicar o site. O [guia do Firebase](firebase-guia.md) tem os passos.

## Testes

| Onde | O que garante |
|---|---|
| `testes/jogos.test.js` e um por jogo mais recente | Solução única, em vários níveis e sementes |
| `testes/progresso.test.js`, `ingles-progresso.test.js` | Validação, junção, limpeza, dois separadores |
| `testes/sincroniza.test.js`, `fila.test.js`, `registo.test.js`, `series.test.js` | Falhas de rede, repetições, tempo ativo, rascunhos |
| `testes/ingles-*.test.js` | Conteúdo completo, perguntas sem ambiguidade, sons aprovados, leitor |
| `testes/indicadores.test.js`, `painel.test.js` | Contas do painel, e nada da conta entra como HTML |
| `testes/offline.test.js` | Lista de ficheiros, instalação e cache |
| `firebase/*.test.js` | Regras de acesso e `nuvem.js`, no emulador |

O aspeto e o som não têm testes automáticos: experimentam-se no navegador, a 360 px de largura, em claro e escuro.

## Publicação

Cada push para `main` corre o [`deploy.yml`](../.github/workflows/deploy.yml):

1. testes do site e, em paralelo, testes das regras no emulador;
2. troca de `PUBLICACAO` em `sw.js` pelo commit;
3. publicação de `site/` no GitHub Pages, só se tudo passou.

Num pull request só correm os testes. As regras do Firestore **não** são publicadas por aqui.

Uma única vez, em **Settings → Pages**, escolhe-se **Source: GitHub Actions**.

## Limites conhecidos

- Se a mesma palavra for treinada sem internet em dois aparelhos, fica a contagem do mais recente, não a soma. O mesmo acontece com as séries de um jogo.
- O histórico do painel começa quando a conta passou a ser usada. O que se jogou antes conta para o progresso, mas não tem tempos.
- «Ouvir», nos jogos, só aparece se o aparelho tiver uma voz de português de Portugal.
- Mudar a lista de jogos muda os desafios já sorteados para cada data.

## Porquê assim

As decisões, com as alternativas que ficaram de fora, estão nos desenhos aprovados: [conta e indicadores](superpowers/specs/2026-12-24-conta-e-indicadores-design.md) e [módulo Inglês](superpowers/specs/2026-12-24-modulo-ingles-design.md).
