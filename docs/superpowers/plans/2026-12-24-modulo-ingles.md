# Módulo Inglês: plano de implementação

> **Para quem executa:** SUB-SKILL OBRIGATÓRIA: superpowers:subagent-driven-development ou superpowers:executing-plans, tarefa a tarefa. Os passos usam caixas (`- [ ]`).

**Objetivo:** um segundo módulo, em que a criança aprende 48 palavras de inglês pelo som, em 12 lições, e o pai vê como corre.

**Arquitetura:** a sincronização, o registo e a limpeza passam a servir qualquer módulo. O Inglês vive em `site/js/ingles/`, com conteúdo, progresso e lições puros e testados sem browser; só os ecrãs e o leitor de som tocam na página. Os sons são criados no computador do pai, aprovados de ouvido e publicados com o site.

**Tecnologia:** módulos ES nativos, Node 22, Firebase como está. Na ferramenta dos sons: Python 3, Piper 1.9.2, voz `en_GB-cori-high`, conversor de MP3.

**Desenho:** [2026-12-24-modulo-ingles-design.md](../specs/2026-12-24-modulo-ingles-design.md). Lê os dois.

## Regras para todas as tarefas

- Textos em pt-PT, por «tu», frases curtas. Nunca castigar: ela não vê pontuação, força, tempo nem perdas.
- O id do módulo é `ingles`. A chave nova é `serra-ingles`. As chaves e os ids que já existem não mudam.
- Ids de lições (`animais-1`) e de palavras (`cat`) não mudam depois de publicados.
- Repositório público: nenhum email, nome ou identificador de conta. Nos testes usa `crianca@exemplo.pt`, `pai@exemplo.pt` e `f1`.
- `site/` continua sem build e sem npm. A ferramenta dos sons fica em `ferramentas/sons/`, fora do site e do `npm test`.
- O acaso nas perguntas usa o `r` recebido, nunca `Math.random()`.
- Alvos de 44 px ou mais, testar a 360 px, a cor nunca é a única pista. Texto em inglês leva `lang="en"`.
- Todo o ficheiro novo em `site/` entra no `sw.js` na mesma tarefa.
- `app.js` e os ecrãs importam-se em círculo: ao ler um módulo, não se usa logo o que vem de `app.js`; embrulha-se numa função.
- Os testes atuais dos jogos passam sempre. Só mudam onde uma tarefa o diz.
- **Commits, pushes e downloads só com autorização do dono.** «Preparar» é `git add` dos ficheiros da tarefa e parar aí. Nada se publica antes da tarefa 13.
- Testes interativos no Chrome, nunca no browser interno.

## O que mais facilmente corre mal

1. **As regras novas não estão na consola** quando o site sai: o progresso do inglês é recusado, e os jogos têm de continuar a sincronizar. (Tarefa 1)
2. **Havia um rascunho da versão antiga** no aparelho quando a nova abre: a série dos jogos não se pode perder. (Tarefa 2)
3. **Ela sai a meio e volta no dia seguinte:** as palavras já ouvidas contam, a lição não fica feita e a seguinte continua fechada. (Tarefas 4 e 9)
4. **Um som falha ou o telemóvel bloqueia-o:** a lição não encrava nem conta erro. (Tarefas 8 e 9)
5. **Toques repetidos e rápidos** num cartão ou em «Continuar»: não saltam perguntas nem contam dois erros. (Tarefa 9)

## Ficheiros

| Ficheiro | Para que serve |
|---|---|
| `site/js/sincroniza.js` (muda) | Recebe `novo`, `valida` e `junta`; `encadeia` corre um módulo a seguir ao outro |
| `site/js/series.js`, `registo.js` (mudam) | Registo de qualquer módulo |
| `site/js/ingles/conteudo.js` | Temas, lições, palavras, frases e desenhos que se confundem |
| `site/js/ingles/progresso.js` | `serra-ingles`: validar, juntar, força, lições abertas |
| `site/js/ingles/perguntas.js` | Revisão e perguntas de uma lição |
| `site/js/ingles/desenhos.js` | Desenho de cada palavra e cena |
| `site/js/ingles/sons.js` | Nome do ficheiro de cada som; escrito pela ferramenta |
| `site/js/ingles/som.js` | Tocar um som, normal ou devagar |
| `site/js/ingles/licao.js` | O andamento de uma lição, sem página |
| `site/js/ingles/ecra.js` | Caminho e ecrã da lição |
| `site/js/mundo.js` | «Olá! Onde vamos hoje?» |
| `ferramentas/sons/` | Criar, controlar e aprovar os sons |

---

### Tarefa 1: sincronizar vários módulos

**Ficheiros:** mudar `site/js/sincroniza.js`, `site/js/app.js`, `testes/sincroniza.test.js`.

**Produz:**
- `sincroniza({ nuvem, fila, familia, modulo, novo, valida, junta, le, grava, copia })`, com o mesmo resultado de hoje.
- `encadeia(lista): { corre(): Promise<void>, estado(): { porEnviar, problema } }`: corre cada uma até ao fim antes da seguinte, mesmo que uma tenha problema. `problema` é o mais grave: `'sem-sessao'`, depois `'sem-rede'`, depois `'outro'`, depois `null`. `porEnviar` conta-se uma vez, porque a fila é comum.

- [ ] **1. Testes que falham:**
  - `sincroniza` usa as funções recebidas: com `novo: () => ({ x: 0 })`, `valida: (p) => p` e `junta: (a, b) => ({ x: Math.max(a.x, b.x) })`, local `{ x: 1 }` e remoto `{ x: 4 }` acabam ambos em `{ x: 4 }`.
  - `encadeia`: a primeira falha com `'recusada'` e a segunda corre na mesma; a ordem é a da lista; duas chamadas ao mesmo tempo correm uma vez só.
  - `encadeia`: `'outro'` e `'sem-sessao'` dão `'sem-sessao'`; 3 na fila dão `porEnviar: 3`, e não 6.
- [ ] **2. Correr** `node --test testes/sincroniza.test.js`. Esperado: falham os novos.
- [ ] **3. Implementar.** Nos testes que já existem, só se acrescentam `novo`, `valida` e `junta` dos jogos à montagem. Em `app.js`, `sinc = encadeia([jogos])`; o Inglês entra na tarefa 10.
- [ ] **4. Correr** `npm test`. Esperado: tudo passa.
- [ ] **5. Preparar.**

### Tarefa 2: registar qualquer módulo

**Ficheiros:** mudar `site/js/series.js`, `site/js/registo.js`, `testes/series.test.js`, `testes/registo.test.js`.

**Produz:**
- `nova({ modulo = 'jogos', ...dados }, agora, id)`: rascunho `{ id, v: 1, modulo, dados: { ...dados, erros: 0, dicas: 0 }, dia, inicio, fim, ativo, mexeu }`.
- `registo(...)` com `comeca({ modulo = 'jogos', ...dados })`. A chamada dos jogos, `comeca({ jogo, nivel, modo })`, não muda, nem o registo que daí sai.

- [ ] **1. Testes que falham:**
  - `comeca({ modulo: 'ingles', licao: 'animais-1' })`, um erro, uma dica e `acaba()` dão `modulo: 'ingles'` e `dados` igual a `{ licao: 'animais-1', erros: 1, dicas: 1 }`.
  - Rascunho antigo em `serra-rascunho`, `{ id, v: 1, jogo: 'cof', nivel: 2, modo: 'dia', dia, inicio, fim, ativo, erros: 1, dicas: 0, mexeu: true }`: `recupera()` põe na fila uma desistência igual à que a versão atual poria.
  - Rascunho do inglês recupera-se; rascunho com `dados` em falta ou sem números é ignorado sem lançar.
- [ ] **2. Correr** os dois ficheiros de teste. Esperado: falham os novos.
- [ ] **3. Implementar.** Se algum teste atual olhar para dentro do rascunho (`r.jogo`), passa a olhar para `r.dados.jogo`; o que confirma o registo enviado não muda.
- [ ] **4. Correr** `npm test`. Esperado: tudo passa.
- [ ] **5. Preparar.**

### Tarefa 3: regras de acesso

**Ficheiros:** mudar `firebase/firestore.rules`, `firebase/regras.test.js`.

**Produz:** `ingles` aceite em `estado/{modulo}` e em `registos`, com `dados` a ter exatamente `licao` (`^[a-z]{2,12}-[0-9]{1,2}$`), `erros` e `dicas` (inteiros de 0 a 9999).

- [ ] **1. Testes que falham:**

| Quem | O quê | Resultado |
|---|---|---|
| criança, pai | escrever `estado/ingles`; criar registo `ingles` com `licao: 'animais-1'` ou `'rever-1'` | aceite |
| criança | `licao: 'Animais 1'`; `erros: -1`; campo a mais; sem `dicas` | recusado |
| criança | `modulo: 'ingles'` com `dados` de jogo, e o contrário | recusado |
| criança | mudar `apagadoEm` de `estado/ingles` | recusado |
| outra família, sem login | ler ou escrever `estado/ingles` | recusado |

- [ ] **2. Correr** em `firebase/`: `npm test`. Esperado: falham as linhas «aceite».
- [ ] **3. Implementar** em `modulo()`, numa função `dadosIngles(d)` e em `dadosValidos()`.
- [ ] **4. Correr** outra vez. Esperado: passam os novos e os 57 atuais.
- [ ] **5. Preparar.** As regras só vão para a consola na tarefa 13.

### Tarefa 4: progresso do inglês

**Ficheiros:** criar `site/js/ingles/progresso.js`, `testes/ingles-progresso.test.js`; mudar `site/sw.js`.

**Consome:** nada das outras tarefas. A ordem das lições é recebida como argumento, para não depender do conteúdo.

**Produz**, com a forma `{ v: 1, t, r, licoes: { [id]: { n, t } }, palavras: { [id]: { f, d, v, e, t } } }`:
- `novo()`, `valida(x)` (ou `null`), `junta(a, b)`, com o mesmo contrato dos jogos.
- `ouviu(p, id, agora)`: cria a palavra a zeros, se ainda não existir.
- `respondeu(p, id, resultado, { dia, agora })`, com `resultado` `'certa' | 'ajudada' | 'errada'`. Soma 1 a `v`; `'errada'` soma 1 a `e` e tira 1 a `f`, até 0; `'certa'` soma 1 a `f`, até 3, só se `d != dia`, e grava `d = dia`.
- `acabou(p, licao, agora)`; `aberta(p, ordem, licao)`: a primeira, ou a que vem depois de uma com `n > 0`; `seguinte(p, ordem)`: a primeira por fazer, ou `null`.
- `descobertas(p): number`; `sabe(p): id[]` (`f >= 2`); `aprender(p): id[]` (as outras); `custa(p): id[]` (`v >= 4` e `e / v >= 0.5`).
- `I` (o progresso vivo), `guarda()`, `substitui(p)`, `experimenta()`, `apaga()`, `esqueceLimpeza()`, com o mesmo comportamento dos nomes iguais em `site/js/progresso.js`.

- [ ] **1. Testes que falham:**
  - `valida`: `null` sem `v: 1`; deita fora ids que não cumpram os formatos; `f` fica entre 0 e 3; uma hora mais de um dia no futuro passa a 0.
  - `respondeu`: duas `'certa'` no mesmo dia dão `f: 1`, em dois dias dão `f: 2`; quatro dias dão `f: 3`; `'ajudada'` só muda `v`; `'errada'` com `f: 0` fica em 0.
  - `sabe`, `aprender` e `custa`: 3 perguntas com 3 erros não custa; 4 com 2 custa; 4 com 1 não.
  - `aberta`: sem nada feito só abre a primeira; sair a meio (`ouviu` sem `acabou`) não abre a segunda, mas conta em `descobertas`.
  - `junta`: comutativa; maior `n`; palavra mais recente; uma limpeza apaga só o que é anterior; juntar duas vezes dá o mesmo.
  - Duas janelas não apagam o que a outra gravou; com `experimenta()` nada fica em `serra-ingles`; sem armazenamento não lança.
- [ ] **2. Correr** `node --test testes/ingles-progresso.test.js`. Esperado: falha por módulo inexistente.
- [ ] **3. Implementar.** `hora` e `num` passam a ser exportados de `site/js/progresso.js`, em vez de copiados.
- [ ] **4. Correr** `npm test`. Esperado: tudo passa.
- [ ] **5. Preparar.**

### Tarefa 5: conteúdo e perguntas

**Ficheiros:** criar `site/js/ingles/conteudo.js`, `site/js/ingles/perguntas.js`, `testes/ingles-conteudo.test.js`; mudar `site/sw.js`.

**Consome:** a forma do progresso da tarefa 4.

**Produz:**
- `TEMAS: [{ id, nome, licoes: [{ id, palavras: id[4], frases: Frase[2] }] }]`, com os ids `animais`, `cores`, `numeros` e `comida`; `ORDEM: id[]`, as 12 lições; `LICAO: { [id]: licao }`.
- `PALAVRAS: { [id]: { pt, o } }`, em que `o` é o artigo ou `''`; `CONFUNDEM: id[][]`.
- `Frase = { id: 'animais-1-a', en, pt, cena, erradas: [cena, cena] }` e `Cena = { que: id, cor?: id, n?: number, gosta?: true }`.
- `revisao(p, { fora: id[], n }): id[]`: menor `f`, depois `t` mais antigo; nunca repete.
- `pergunta(r, id, outras: id[]): { id, o: id[3], a }`: erradas do mesmo tema, já conhecidas ou da mesma lição, e nenhuma que se confunda com outra opção.
- `passos(r, p, licao): Passo[]`, com `tipo` `'lembra' | 'ouve' | 'descobre' | 'repete' | 'junta'`, e `treino(r, p): Passo[]`, com até 8 de `'lembra'`.

As palavras são as da tabela do desenho. `CONFUNDEM`: bird, duck, owl; milk, water; orange, red, brown; black, grey, purple. As frases:

| Lição | a | b |
|---|---|---|
| animais-1 | It's a cat. | It's a fish. |
| animais-2 | It's a frog. | It's a horse. |
| animais-3 | It's an owl. | It's a cow. |
| cores-1 | It's a red fish. | It's a yellow bird. |
| cores-2 | It's a black cat. | It's a white rabbit. |
| cores-3 | It's a brown bear. | It's a grey horse. |
| numeros-1 | Two dogs. | Three cats. |
| numeros-2 | Five frogs. | Six ducks. |
| numeros-3 | Nine cows. | Ten birds. |
| comida-1 | I like apples. | I like milk. |
| comida-2 | I like cheese. | I like cake. |
| comida-3 | I like soup. | I like strawberries. |

- [ ] **1. Testes que falham:**
  - 4 temas, 12 lições, 48 palavras sem repetições, 24 frases; cada palavra tem `pt`.
  - Cada cena, certa ou errada, só usa palavras dessa lição ou de anteriores, e cada errada difere da certa numa coisa só. As cores trocadas não estão juntas em `CONFUNDEM`, e as quantidades trocadas diferem em 2 ou mais, para não ser um exercício de contar.
  - Em 200 sementes por lição, com todas as anteriores feitas: três opções diferentes, `o[a] == id`, nenhum par de `CONFUNDEM`, e a mesma semente dá o mesmo.
  - `passos`: na `animais-1` não há `'lembra'`; na `animais-2` há 4; depois vêm 4 de `'ouve'`, 4 de `'descobre'`, 4 de `'repete'` e 2 de `'junta'`, por esta ordem.
  - `revisao`: a mais fraca primeiro, em empate a mais antiga; nunca traz palavras da própria lição; com só 2 conhecidas devolve 2.
  - Simulação: uma lição por dia, sempre certa, pela ordem: no fim das 12, `sabe(p).length >= 32`.
- [ ] **2. Correr** `node --test testes/ingles-conteudo.test.js`. Esperado: falha por módulo inexistente.
- [ ] **3. Implementar.**
- [ ] **4. Correr** `npm test`. Esperado: tudo passa. Se a simulação não chegar a 32, para e fala com o dono: é o objetivo do desenho.
- [ ] **5. Preparar.**

### Tarefa 6: sons

**Ficheiros:** criar `ferramentas/sons/lista.mjs`, `gera.py`, `controlo.py`, `test_controlo.py`, `aprova.py`, `README.md`, `requirements.txt`; criados pela ferramenta: `site/sons/*.mp3` e `site/js/ingles/sons.js`; criar `testes/ingles-sons.test.js`; mudar `.gitignore`, `site/sw.js`.

**Consome:** `TEMAS` e `PALAVRAS` da tarefa 5.

**Produz:**
- `SONS: { [id]: '<id>-<8 letras do sha256>.mp3' }`, com 72 entradas: 48 palavras e 24 frases, pelo id.
- Em `sw.js`, uma lista `SONS`, entre marcas, que a ferramenta reescreve.
- `controla(amostras, taxa) -> None | str` em `controlo.py`: `None` se está bem, ou a razão da recusa.

- [ ] **1. Pedir autorização** para descarregar o conversor de MP3, com nome, origem e tamanho. O Piper e a voz já estão na pasta temporária; se já lá não estiverem, pedir outra vez.
- [ ] **2. Testes de `controla` que falham** (`python -m unittest`), com sons feitos no teste: um só som de 0,5 s passa; um som, 0,3 s de silêncio e outro som é recusado; silêncio total é recusado; uma palavra com mais de 1,2 s é recusada. Uma frase aceita pausas e vai até 3 s.
- [ ] **3. Implementar `controlo.py` e `gera.py`.** Palavras pedidas como `Red!`; frases tal como estão escritas; `length_scale` 1,15. Até 8 tentativas por som; se nenhuma passar, a ferramenta diz qual foi e acaba com erro. Corta silêncios, iguala o volume e grava logo em MP3 mono de 64 kbit/s, para se aprovar o ficheiro que é publicado. Os candidatos ficam numa pasta ignorada pelo git.
- [ ] **4. Implementar `aprova.py`:** página só em `127.0.0.1`, com texto, tradução, «Ouvir», «Está bem» e «Repetir». «Está bem» copia para `site/sons/` e atualiza `sons.js` e `sw.js`. «Repetir» cria outro candidato. Fechar e voltar a abrir continua onde ficou.
- [ ] **5. Teste que falha** em `testes/ingles-sons.test.js`: cada palavra e frase tem som; não há sons a mais em `site/sons/`; o sha256 de cada ficheiro bate com o nome; o total fica abaixo de 1,5 MB.
- [ ] **6. Gerar os 72 e parar: o dono ouve e aprova.** Nenhum som entra sem isso.
- [ ] **7. Correr** `npm test`. Esperado: tudo passa, com os 72 aprovados.
- [ ] **8. Preparar.**

### Tarefa 7: desenhos

**Ficheiros:** criar `site/js/ingles/desenhos.js`, `testes/ingles-desenhos.test.js`; mudar `site/sw.js`.

**Consome:** `AN` de `site/js/desenhos.js` (raposa, coelho, mocho, rã, urso, pato); `PALAVRAS` e `Cena` da tarefa 5.

**Produz:** `desenho(id): string` e `cena(c): string`, ambos SVG com `role="img"` e `aria-label` em português. Cores com o nome em português no cartão, e também nas cenas com cor. Números com algarismo e pedras; cenas com `n` também mostram o algarismo. `gosta` mostra o Pintas com um coração e a comida.

- [ ] **1. Testes que falham:** as 48 palavras e as 72 cenas têm desenho; nenhum tem `undefined`, `NaN` nem texto em inglês; `cena({ que: 'fish', cor: 'red' })` e `cena({ que: 'fish', cor: 'blue' })` diferem e dizem «vermelho» e «azul»; `cena({ que: 'cat', n: 3 })` tem três gatos.
- [ ] **2. Correr** `node --test testes/ingles-desenhos.test.js`. Esperado: falha por módulo inexistente.
- [ ] **3. Desenhar e implementar**, no estilo dos animais que já existem. Sem emojis.
- [ ] **4. Ver todos no Chrome**, numa página temporária fora do projeto, em claro e escuro e com 96 px de lado. Corrigir o que não se reconhecer. **Mostrar ao dono e esperar pela resposta dele.**
- [ ] **5. Correr** `npm test`. Esperado: tudo passa.
- [ ] **6. Preparar.**

### Tarefa 8: tocar sons, também sem internet

**Ficheiros:** criar `site/js/ingles/som.js`, `testes/ingles-som.test.js`; mudar `site/sw.js`, `testes/offline.test.js`.

**Consome:** `SONS` da tarefa 6.

**Produz:**
- `leitor({ audio, busca, ficheiros }): { toca(id, { devagar } = {}): Promise<boolean>, para() }`. `true` quando acaba de tocar; `false` se falhar, se for bloqueado ou se outro som o substituir. Nunca lança. Um só elemento de áudio; o ficheiro é lido inteiro antes de tocar, porque o Safari pede partes do ficheiro que a cache não sabe dar. `devagar` é `playbackRate = 0.75` com `preservesPitch`.
- No `sw.js`, ao instalar, cada som vem de uma cache `serra-` anterior se lá estiver, e só da rede se faltar.

- [ ] **1. Testes que falham:**
  - `leitor`: toca e devolve `true`; ficheiro em falta, `play()` recusado e id desconhecido devolvem `false`; um segundo `toca` pára o primeiro, que devolve `false`; depois de `devagar`, o seguinte volta a 1.
  - `sw`: na versão `v2`, com a cache `v1` completa, nenhum pedido a `sons/`; com um som novo, um só pedido; se esse falhar, a `v2` não se instala e a `v1` fica inteira; depois de ativar, os sons continuam a ser servidos sem rede.
- [ ] **2. Correr** os dois ficheiros. Esperado: falham os novos.
- [ ] **3. Implementar.**
- [ ] **4. Correr** `npm test`. Esperado: tudo passa.
- [ ] **5. Preparar.**

### Tarefa 9: a lição

**Ficheiros:** criar `site/js/ingles/licao.js`, `testes/ingles-licao.test.js`, a parte da lição de `site/js/ingles/ecra.js`; mudar `site/index.html` (`main#licao`), `site/css/estilo.css`, `site/js/casa.js` (`ver`), `site/sw.js`.

**Consome:** `passos` e `treino` (5), `ouviu`, `respondeu` e `acabou` (4), `leitor` (8), `desenho` e `cena` (7), e o `registo` (2).

**Produz:**
- `licao({ passos, aoResponder(id, resultado), aoOuvir(id), aoErrar(), aoPedirDica(), aoAcabar() })` → `{ atual(), responde(i), dica(), segue(), feitos(), total }`.
  - `atual()` → `{ tipo, id, o, a, foraDeJogo: number[], resolvido }`.
  - `responde(i)` → `'certa' | 'errada' | null`; `null` se já está resolvido ou se esse cartão já saiu.
  - `dica()` → `{ devagar: true, texto }`, depois `{ tira: i }`, depois `{ pt }`, depois `null`.
  - `segue()` só avança com o passo resolvido; `'ouve'` e `'repete'` contam como resolvidos.
- `joga(licao)` em `ecra.js`, que abre o ecrã, e `ligaIngles(registo)`, como `liga` em `jogar.js`.

- [ ] **1. Testes que falham:**
  - Lição sem erros: `aoResponder` recebe `'certa'` uma vez por cada palavra de `'lembra'` e `'descobre'`, nunca nas frases; `aoAcabar` corre uma vez.
  - Errar e depois acertar dá só `'errada'`; dica e depois acertar dá `'ajudada'`; o mesmo cartão errado duas vezes conta um erro.
  - Depois de resolvido, `responde` devolve `null`; dois `segue()` seguidos não saltam um passo por resolver.
  - `dica`: a segunda tira sempre um cartão errado que ainda esteja em jogo; com um só errado em jogo, passa à terceira.
  - Sair a meio: `aoAcabar` não corre e o que já foi respondido fica entregue.
- [ ] **2. Correr** `node --test testes/ingles-licao.test.js`. Esperado: falha por módulo inexistente.
- [ ] **3. Implementar `licao.js`** e correr outra vez. Esperado: passa.
- [ ] **4. Fazer o ecrã.** Textos fixos do desenho: «Ouves o Pintas? Se não, aumenta o som.», «Esse é o cão: *dog*. Ouve outra vez.», «Repara em como a palavra começa.», «Já disse», «Aprendeste 4 palavras», «Toca para ouvir outra vez». O som começa depois de um toque; se `toca` der `false`, mostra-se o último texto e a lição segue. A palavra escrita só aparece em `'ouve'`, depois de tocar.
- [ ] **5. Ver no Chrome a 360 px**, em claro e escuro: lição completa, erro, três dicas, som em falta, sair a meio, toques rápidos. Nada em inglês escrito em `'lembra'`, `'descobre'` e `'junta'`, nem nos `aria-label`.
- [ ] **6. Correr** `npm test`. Esperado: tudo passa.
- [ ] **7. Preparar.**

### Tarefa 10: escolher o módulo e o caminho

**Ficheiros:** criar `site/js/mundo.js`; completar `site/js/ingles/ecra.js`; mudar `site/index.html` (`main#mundo`, `main#caminho`), `site/css/estilo.css`, `site/js/app.js`, `casa.js`, `pais.js`, `site/sw.js`.

**Consome:** `encadeia` (1), `aberta`, `seguinte`, `descobertas` e `I` (4), `ORDEM` e `TEMAS` (5), `joga` (9).

**Produz:** `mundo()` abre «Olá! Onde vamos hoje?», com o nome se houver; `caminho()` abre as 12 lições; `ver` conhece `mundo`, `caminho` e `licao`.

- [ ] **1. Ligar em `app.js`:** o aparelho da criança abre em `mundo()`; `sinc = encadeia([jogos, ingles])`; o registo liga-se aos dois módulos; `esqueceLimpeza` e `experimenta` valem para os dois; quando a conta traz progresso novo, redesenha-se o ecrã que estiver à vista (`mundo`, `home` ou `caminho`), nunca uma lição a meio.
- [ ] **2. Fazer os dois ecrãs.** Os jogos e o caminho têm um botão para voltar ao `mundo`. «Área dos pais» está no `mundo` e na `home`; «Voltar» leva ao `mundo`. No painel do pai, «Experimentar os jogos» passa a «Experimentar» e abre o `mundo`.
- [ ] **3. No caminho:** lição feita com ✓, a seguinte com o Pintas, as fechadas com cadeado. Tocar numa fechada diz «Primeiro, faz a lição que está com o Pintas.» «Treinar» aparece depois de `animais-3`. «Já descobriste 23 palavras», e «1 palavra» no singular.
- [ ] **4. Ver no Chrome a 360 px**, com a nuvem a fingir: sem conta, conta da criança, conta do pai a experimentar (nada fica em `serra-ingles`), progresso a chegar da conta com o caminho aberto, e `ingles` recusado pela nuvem com os jogos a sincronizar na mesma.
- [ ] **5. Correr** `npm test`. Esperado: tudo passa.
- [ ] **6. Preparar.**

### Tarefa 11: Área dos pais, código e limpeza

**Ficheiros:** mudar `site/js/pais.js`, `site/js/progresso.js`, `site/js/conta.js` (texto), `site/index.html`, `testes/progresso.test.js`, `testes/conta.test.js`.

**Produz:** `exporta(jogos = S, ingles)` põe o inglês no campo `ingles` do código; `importa(codigo)` junta os dois e aceita códigos antigos. «Apagar todo o progresso» passa a apagar os dois módulos.

- [ ] **1. Testes que falham:** um código novo devolve os dois módulos; um código antigo entra e o inglês fica como estava; `valida` dos jogos aceita um código novo e ignora `ingles`, como faria a versão publicada; um `ingles` estragado não impede os jogos de entrar; uma limpeza dentro do código não apaga nada.
- [ ] **2. Correr** `node --test testes/progresso.test.js`. Esperado: falham os novos.
- [ ] **3. Implementar**, sem `progresso.js` importar o módulo do inglês: quem junta as duas partes é `pais.js`.
- [ ] **4. Textos:** «Lições de inglês feitas: 5 de 12»; conselhos do desenho; aviso de que o inglês precisa de som; «Apagar todo o progresso, jogos e inglês»; em `textoEstado`, «séries» passa a «registos».
- [ ] **5. Correr** `npm test` e ver no Chrome. Esperado: tudo passa.
- [ ] **6. Preparar.**

### Tarefa 12: painel do pai

**Ficheiros:** mudar `site/js/indicadores.js`, `site/js/painel.js`, `site/index.html`, `testes/indicadores.test.js`, `testes/painel.test.js`, `firebase/painel.test.js`.

**Consome:** `sabe`, `aprender` e `custa` (4), `ORDEM` e `PALAVRAS` (5), registos da tarefa 2.

**Produz:** `resume(...)` devolve também `modulos: { jogos: segundos, ingles: segundos }`; `ingles(progresso, ativo): string`, o HTML da secção.

- [ ] **1. Testes que falham:** o tempo por módulo soma o total; registos do inglês não aparecem em `jogos`; a secção mostra «5 de 12», as contagens e «owl (mocho)»; sem progresso diz «Ainda não começou.»; progresso estragado ou com HTML não entra na página; no emulador, «Apagar tudo da conta» deixa os dois módulos vazios com o mesmo `apagadoEm` e sem registos.
- [ ] **2. Correr** os três ficheiros. Esperado: falham os novos.
- [ ] **3. Implementar.** «Tempo a jogar» passa a «Tempo», com o total e o de cada módulo. Só com jogos no período, os números dos jogos ficam iguais aos de hoje. «Descarregar os dados» já traz tudo o que há em `estado`: confirmar com um teste.
- [ ] **4. Correr** `npm test` e o emulador, e ver no Chrome a 360 px. Esperado: tudo passa.
- [ ] **5. Preparar.**

### Tarefa 13: verificar tudo, documentar e publicar

**Ficheiros:** mudar `CLAUDE.md`, `README.md`, `docs/firebase-guia.md`.

- [ ] **1. Documentar:** módulos, chave `serra-ingles`, como juntar uma lição (conteúdo, desenho, som, teste), regra «nenhum som entra sem ser ouvido», créditos da voz, e como atualizar as regras na consola.
- [ ] **2. Percurso completo no Chrome a 360 px:** aparelho com progresso dos jogos da versão atual passa para a nova sem perder nada; três lições seguidas; sem internet depois da primeira visita, com som; dois separadores.
- [ ] **3. Correr** `npm test` várias vezes ao mesmo tempo, e o emulador. Esperado: sem falhas intermitentes.
- [ ] **4. Parar: o dono cola as regras na consola do Firebase** e confirma.
- [ ] **5. Parar: autorização para commit e push.** Depois, acompanhar o deploy e comparar o site com o commit.
- [ ] **6. No telemóvel da criança, com o dono:** abrir duas vezes, som, volume, uma lição inteira, modo de avião e «Tudo guardado».

## O que o dono tem de fazer, e quando

| Tarefa | O quê |
|---|---|
| 6 | Autorizar o conversor de MP3; ouvir e aprovar 72 sons |
| 7 | Ver os desenhos |
| 13 | Colar as regras na consola, autorizar a publicação e testar no telemóvel |
