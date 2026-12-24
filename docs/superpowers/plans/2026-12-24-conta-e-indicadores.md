# Conta Google, progresso na nuvem e indicadores: plano de implementação

> **Para quem executa:** SUB-SKILL OBRIGATÓRIA: superpowers:subagent-driven-development ou superpowers:executing-plans, tarefa a tarefa. Os passos usam caixas (`- [ ]`).

**Objetivo:** a criança entra com a conta Google, joga com ou sem rede, cada série fica registada, e o pai vê indicadores na conta dele.

**Arquitetura:** o localStorage continua a mandar; a nuvem segue-o. A lógica fica em módulos puros testados com `node --test`. Só `nuvem.js` conhece o Firebase, carregado por `import()` depois de o ecrã estar pronto.

**Tecnologia:** módulos ES nativos, Firebase Authentication e Cloud Firestore (plano Spark) pelo CDN da Google, Node 22.

**Desenho:** [2026-12-24-conta-e-indicadores-design.md](../specs/2026-12-24-conta-e-indicadores-design.md). Lê os dois.

## Regras para todas as tarefas

- Projeto Firebase: `serra-do-pintas`, comum a todos os módulos. Esta versão só tem o módulo `'jogos'`. Não construir o ecrã de escolha de módulos nem nada da Língua.
- Na nuvem fala-se de **registos**; nos jogos, um registo é uma **série**. O que é próprio dos jogos vai sempre dentro de `dados`.
- Textos em pt-PT, por «tu», frases curtas. Nunca castigar: a criança não vê tempo, sequência atual nem perdas.
- Repositório público: nenhum email, nome ou identificador de conta em código, testes, regras ou documentos. Nos testes usa `crianca@exemplo.pt`, `pai@exemplo.pt` e a família `f1`.
- `site/` continua sem build e sem npm. Versão do Firebase fixa num só valor (`VERSAO`).
- A chave `serra` e os ids dos jogos não mudam. Chaves novas: `serra-conta`, `serra-fila`, `serra-rascunho`, `serra-copia`.
- Alvos de toque com 44 px ou mais, testar a 360 px, a cor nunca é a única pista.
- Todo o módulo novo em `site/js/` entra em `BASE` no `sw.js` na mesma tarefa (o teste offline exige-o).
- Nenhum jogo espera pela rede. Falhas de rede não mostram avisos à criança.
- **Commits e pushes só com autorização explícita do dono.** «Preparar» quer dizer `git add` dos ficheiros da tarefa e parar aí. Cada push para `main` publica o site.
- Testes interativos no Chrome, nunca no browser interno.

## O que mais facilmente corre mal

1. **A sessão Google acaba** e o aparelho ainda tem conta local: ela joga na mesma, a fila guarda, e a Área dos pais pede para entrar outra vez. (Tarefa 7)
2. **Uma série é sempre recusada** pelas regras: não pode travar o envio das outras. (Tarefa 7)
3. **Aparelho novo, sem nome, mais recente** do que a conta: a junção não pode apagar o nome da saudação. (Tarefa 2)
4. **Segundo separador aberto** com uma série a meio: não pode dar dois registos com o mesmo id. (Tarefa 9)
5. **Relógio do aparelho anda para trás ou localStorage cheio ou estragado**: o tempo nunca é negativo e o jogo não rebenta. (Tarefas 3 e 4)

## Mapa de ficheiros

| Ficheiro | Responsabilidade |
|---|---|
| `site/js/progresso.js` (alterar) | Progresso local; campos novos `seg` e `rec` |
| `site/js/relogio.js` | Contar tempo ativo |
| `site/js/series.js` | Construir o registo de uma série (módulo `jogos`) |
| `site/js/fila.js` | Registos por enviar, de qualquer módulo |
| `site/js/conta.js` | Que conta está neste aparelho e para quê |
| `site/js/firebase-config.js` | `VERSAO` e configuração pública do projeto |
| `site/js/nuvem.js` | Único ficheiro que fala com o Firebase |
| `site/js/sincroniza.js` | Ordem de envio e junção |
| `site/js/entrada.js` | Ecrã de entrada e escolha do uso do aparelho |
| `site/js/indicadores.js` | Contas do painel |
| `site/js/painel.js` | Ecrã do pai |
| `firebase/` | Regras, emulador e testes das regras (com npm próprio) |
| `docs/firebase-guia.md` | Passos do dono na consola |

---

## Fase 0: a conta da criança consegue entrar?

### Tarefa 1: guia do Firebase e página de teste

**Ficheiros:** criar `docs/firebase-guia.md`, `site/js/firebase-config.js`, `site/teste-login.html` (descartável); alterar `site/sw.js`.

**Produz:** `export const VERSAO = '13.5.1'` e `export const CONFIG = { apiKey, authDomain, projectId, appId }`.

- [x] **1. Escrever o guia**, com um passo por linha e o nome dos botões confirmado na documentação atual:
  1. Criar o projeto `serra-do-pintas`, sem Analytics, no plano Spark.
  2. Authentication: ligar só «Google». Em domínios autorizados, deixar o do site e `localhost`.
  3. Registar uma aplicação Web e copiar a configuração.
  4. Confirmar que a chave está restrita às APIs do Firebase (vem assim de origem).
  5. Criar o Firestore em modo de produção, região `europe-southwest1` (**não se muda depois**).
  6. Family Link: Controlos → Definições da conta → Controlos para apps de terceiros.
  7. (Tarefa 10) Colar as regras, criar os documentos `autorizados/{email em minúsculas}` com `familia` e `papel`, e desligar a criação de utilizadores.
- [x] **2. O dono faz os passos 1 a 6** e dá a configuração web. Não pedir nem receber palavras-passe.
- [x] **3. Criar a página de teste.** Carrega o SDK ao abrir e só depois ativa o botão «Entrar com a Google», porque a janela tem de abrir logo no toque. Usa `signInWithPopup`. Mostra só: «Entrou» ou o código do erro, e se está no Chrome ou na aplicação instalada (`matchMedia('(display-mode: standalone)')`). Não mostra nem guarda dados da conta. Tem `<meta name="robots" content="noindex">`.
- [x] **4. Testar em `localhost`** no Chrome com a conta do dono. Esperado: «Entrou»; ao recarregar, continua com sessão.
- [x] **5. Pedir autorização para publicar a página** e testar com a conta da criança, no telemóvel dela, no Chrome e na aplicação instalada.
- [x] **6. Decidir e escrever o resultado no desenho:** plano A (entra a conta dela) ou plano B (o pai entra no aparelho dela). O código das tarefas seguintes serve os dois.
- [x] **7. Apagar `site/teste-login.html`** e preparar.

---

## Fases 1 e 2: conta, progresso e registo (publicadas juntas)

### Tarefa 2: recordes e junção segura no progresso

**Ficheiros:** alterar `site/js/progresso.js`, `site/js/jogar.js` (`fecha`), `testes/progresso.test.js`.

**Produz:**
- `jogos[id]` passa a ter `seg` e `rec` (inteiros, 0 por omissão), em `valida` e em `jogo`.
- `anota(j, limpo)`: `limpo` → `seg + 1` e `rec = max(rec, seg)`; senão `seg = 0`.
- `substitui(p)`: troca `S` por `valida(p)` e grava **sem mexer em `t`**.
- `experimenta()`: `S = novo()` só em memória; a partir daí `guarda()` não escreve no localStorage.

- [x] **1. Escrever os testes que falham:**

```js
test('códigos antigos continuam a servir', () => {
  const s = valida({ v: 1, jogos: { seq: { l: 2, ok: 3 } } });
  assert.deepEqual([s.jogos.seq.l, s.jogos.seq.seg, s.jogos.seq.rec], [2, 0, 0]);
});
test('o recorde só sobe', () => {
  const j = { seg: 0, rec: 0 };
  for (const limpo of [true, true, false, true]) anota(j, limpo);
  assert.deepEqual([j.seg, j.rec], [1, 2]);
});
test('juntar fica com o maior recorde e não perde o nome', () => {
  const velho = { ...novo(), t: 1, nome: 'Zé', jogos: { seq: { l: 1, ok: 1, lim: 1, up: 0, dn: 0, t: 1, seg: 0, rec: 7 } } };
  const recente = { ...novo(), t: 9, jogos: { seq: { l: 2, ok: 1, lim: 0, up: 0, dn: 0, t: 9, seg: 1, rec: 2 } } };
  for (const m of [junta(velho, recente), junta(recente, velho)])
    assert.deepEqual([m.nome, m.jogos.seq.l, m.jogos.seq.rec], ['Zé', 2, 7]);
});
```

- [x] **2. Correr** `npm test`. Esperado: falham os três.
- [x] **3. Implementar.** Em `fecha`, chamar `anota(j, limpo)` em todos os modos, incluindo a arca. `up` e `dn` não mudam.
- [x] **4. Correr** `npm test`. Esperado: tudo passa, incluindo os testes antigos de `progresso`.
- [x] **5. Preparar.**

### Tarefa 3: tempo ativo e registo de uma série

**Ficheiros:** criar `site/js/relogio.js`, `site/js/series.js`, `testes/series.test.js`; alterar `site/sw.js`.

**Produz:**
- `relogio(agora, limite = 120000)` → `{ toque(), esconde(), mostra(), segundos() }`; `agora` é uma função que devolve milissegundos. Começa a contar ao ser criado. Entre dois toques soma no máximo `limite`. Escondido não soma; `mostra()` conta como toque.
- `nova({ jogo, nivel, modo }, agora, id)` → rascunho `{ id, v: 1, jogo, nivel, modo, dia, inicio, fim, ativo: 0, erros: 0, dicas: 0, mexeu: false }`, com `dia` em data local (usa `iso` de `calendario.js`).
- `fecha(rascunho, { fim, ativo, completa })` → `{ id, serie }`, em que `serie` é o registo a enviar: `{ v: 1, modulo: 'jogos', dia, inicio, fim, ativo, completa, dados: { jogo, nivel, modo, erros, dicas } }`, sem mais campos; devolve `null` se não está completa e `mexeu` é falso.

- [x] **1. Escrever os testes que falham:**

```js
test('relógio: pára após dois minutos sem toques e retoma', () => {
  let t = 0; const r = relogio(() => t);
  t = 30_000; r.toque(); t = 330_000; assert.equal(r.segundos(), 150);
  r.toque(); t = 340_000; assert.equal(r.segundos(), 160);
});
test('relógio: escondido não conta', () => {
  let t = 0; const r = relogio(() => t);
  t = 10_000; r.esconde(); t = 70_000; r.mostra(); t = 75_000; assert.equal(r.segundos(), 15);
});
test('relógio: a hora a andar para trás nunca dá negativo', () => {
  let t = 100_000; const r = relogio(() => t);
  t = 50_000; assert.equal(r.segundos(), 0); r.toque(); t = 55_000; assert.equal(r.segundos(), 5);
});
test('série: abrir e sair sem mexer não se regista', () => {
  const r = nova({ jogo: 'mir', nivel: 1, modo: 'tre' }, new Date(2026, 11, 24, 23, 59).getTime(), 'a');
  assert.equal(r.dia, '2026-12-24');
  assert.equal(fecha(r, { fim: r.inicio + 5000, ativo: 5, completa: false }), null);
  r.mexeu = true;
  assert.deepEqual(fecha(r, { fim: r.inicio + 5000, ativo: 5, completa: false }), { id: 'a', serie: {
    v: 1, modulo: 'jogos', dia: '2026-12-24', inicio: r.inicio, fim: r.inicio + 5000, ativo: 5, completa: false,
    dados: { jogo: 'mir', nivel: 1, modo: 'tre', erros: 0, dicas: 0 } } });
});
```

- [x] **2. Correr** `node --test testes/series.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar.** `fecha` garante `fim >= inicio`.
- [x] **4. Correr** `npm test`. Esperado: tudo passa.
- [x] **5. Preparar.**

### Tarefa 4: fila de séries por enviar

**Ficheiros:** criar `site/js/fila.js`, `testes/fila.test.js`; alterar `site/sw.js`.

**Produz:** `fila(armazem = localStorage)` → `{ poe(id, serie), lista(), tira(id), limpaAntes(ms) }`, na chave `serra-fila`. `lista()` devolve `[{ id, serie }]`. Lê sempre do armazém, para dois separadores não se pisarem.

- [x] **1. Escrever os testes que falham**, com um armazém falso (`getItem`/`setItem` sobre um `Map`):
  - `pôr duas vezes o mesmo id fica uma vez`: `lista().length === 1`.
  - `tira só a que foi enviada`: com `a` e `b`, `tira('a')` deixa `['b']`.
  - `conteúdo estragado conta como fila vazia`: com `serra-fila = '{x'`, `lista()` dá `[]` e `poe` volta a funcionar.
  - `armazém cheio não rebenta`: `setItem` lança; `assert.doesNotThrow(() => f.poe('a', s))`.
  - `limpaAntes(100)` tira a série com `inicio: 99` e deixa a de `inicio: 100`.
- [x] **2. Correr** `node --test testes/fila.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar.**
- [x] **4. Correr** `npm test`. Esperado: tudo passa.
- [x] **5. Preparar.**

### Tarefa 5: regras de acesso

> **Decisão:** `firebase-tools` fica na 15.40.0, a última que aceita Java 21 (a 16 pede Java 25).

**Ficheiros:** criar `firebase/firestore.rules`, `firebase/firebase.json`, `firebase/package.json`, `firebase/regras.test.js`; alterar `.github/workflows/deploy.yml`.

**Produz:** os caminhos `autorizados/{email}`, `familias/{f}/estado/{modulo}` (`{ progresso, apagadoEm }`) e `familias/{f}/registos/{id}`. `{modulo}` só pode ser `jogos`.

- [x] **1. Preparar o emulador.** Dependências só em `firebase/`: `firebase-tools`, `firebase`, `@firebase/rules-unit-testing`. Script `test`: `firebase emulators:exec --only firestore "node --test regras.test.js"`, com o projeto `demo-serra`. Confirmar a versão de Java que o emulador pede. Se a do computador não servir, **não a mudar**: usar uma à parte ou correr só no GitHub Actions, e dizê-lo.
- [x] **2. Escrever os testes que falham.** Contas: criança e pai de `f1`, pai de `f2`, conta sem autorização, email por verificar, sem login.

| Quem | O quê | Esperado |
|---|---|---|
| sem login, sem autorização, email por verificar | ler ou escrever qualquer coisa de `f1` | recusado |
| pai de `f2` | ler e escrever em `f1` | recusado |
| criança | ler o seu `autorizados`; email do token com maiúsculas | aceite |
| criança | ler o `autorizados` do pai; escrever em qualquer `autorizados`; listar | recusado |
| criança, pai | ler e escrever `estado/jogos` | aceite |
| criança, pai | escrever em `estado/xpto`; criar registo com `modulo: 'xpto'` | recusado |
| criança | mudar `apagadoEm` | recusado |
| criança, pai | criar registo válido | aceite |
| criança | repetir o mesmo registo igual | aceite |
| criança, pai | mudar um registo existente | recusado |
| criança | ler ou apagar registos | recusado |
| pai | ler, listar e apagar registos | aceite |
| criança | registo com campo a mais ou a menos (fora e dentro de `dados`), `ativo: -1`, `nivel: 5`, `modo: 'x'`, `fim < inicio` | recusado |

- [x] **3. Correr** `npm test` em `firebase/` com regras que recusam tudo. Esperado: falham as linhas «aceite».
- [x] **4. Escrever as regras:**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function email() { return request.auth.token.email.lower(); }
    function verificado() { return request.auth != null && request.auth.token.email_verified == true; }
    function aut() { return get(/databases/$(db)/documents/autorizados/$(email())).data; }
    function daFamilia(f) {
      return verificado() && exists(/databases/$(db)/documents/autorizados/$(email())) && aut().familia == f;
    }
    function pai(f) { return daFamilia(f) && aut().papel == 'pai'; }
    // Um módulo novo entra aqui e em dadosValidos.
    function modulo(m) { return m in ['jogos']; }
    function dadosJogos(d) {
      return d.keys().hasOnly(['jogo','nivel','modo','erros','dicas'])
        && d.keys().hasAll(['jogo','nivel','modo','erros','dicas'])
        && d.jogo.matches('^[a-z]{2,12}$') && d.nivel is int && d.nivel >= 1 && d.nivel <= 4
        && d.modo in ['dia','sem','tre']
        && d.erros is int && d.erros >= 0 && d.erros <= 9999
        && d.dicas is int && d.dicas >= 0 && d.dicas <= 9999;
    }
    function dadosValidos(r) { return r.modulo == 'jogos' && dadosJogos(r.dados); }
    function registoValido(r) {
      return r.keys().hasOnly(['v','modulo','dia','inicio','fim','ativo','completa','dados'])
        && r.keys().hasAll(['v','modulo','dia','inicio','fim','ativo','completa','dados'])
        && r.v == 1 && r.dia.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
        && r.inicio is int && r.fim is int && r.fim >= r.inicio
        && r.ativo is int && r.ativo >= 0 && r.ativo <= 86400
        && r.completa is bool && r.dados is map && dadosValidos(r);
    }
    match /autorizados/{e} { allow get: if verificado() && email() == e; }
    match /familias/{f}/estado/{m} {
      allow read: if daFamilia(f);
      allow create, update: if daFamilia(f) && modulo(m)
        && request.resource.data.keys().hasOnly(['progresso','apagadoEm'])
        && request.resource.data.progresso is map && request.resource.data.apagadoEm is int
        && (pai(f) || request.resource.data.apagadoEm == (resource == null ? 0 : resource.data.apagadoEm));
    }
    match /familias/{f}/registos/{id} {
      allow create: if daFamilia(f) && registoValido(request.resource.data);
      allow update: if daFamilia(f) && request.resource.data == resource.data;
      allow read, delete: if pai(f);
    }
  }
}
```

- [x] **5. Correr** outra vez. Esperado: passam todas as linhas da tabela.
- [x] **6. No workflow,** acrescentar o trabalho `regras` (Java que o emulador pede, `npm ci` e `npm test` em `firebase/`), e `publicar` passa a precisar de `testar` e `regras`.
- [x] **7. Preparar,** com o `package-lock.json` de `firebase/`.

### Tarefa 6: ligação ao Firebase

> **Decisões:** usa `firebase-firestore-lite.js`, porque o completo fica à espera sem rede em vez de dar erro; `unknown` conta como `sem-rede`; os registos do SDK estão calados, porque mostravam o email na consola. `firebase/nuvem.test.js` corre o `nuvem.js` verdadeiro contra o emulador.

**Ficheiros:** criar `site/js/nuvem.js`, `testes/nuvem.test.js`; alterar `site/sw.js`.

**Consome:** `VERSAO` e `CONFIG` da tarefa 1; caminhos da tarefa 5.

**Produz** (nada disto carrega o Firebase ao importar o módulo):
- `prepara(): Promise<void>` carrega o SDK e espera pela sessão guardada. Pode ser chamada várias vezes.
- `entra(): Promise<{ uid, familia, papel }>`; falha com `Error` cujo `code` é `'sem-rede' | 'cancelado' | 'bloqueado' | 'sem-autorizacao' | 'outro'`.
- `sai(): Promise<void>` e `sessao(): string | null` (uid).
- `trocaProgresso(familia, modulo, f): Promise<{ progresso, apagadoEm }>`: numa transação lê, chama `f({ progresso | null, apagadoEm })`, que devolve o progresso a gravar, e só escreve se mudou.
- `enviaRegisto(familia, id, registo): Promise<void>`; falha com `code` `'sem-rede' | 'sem-sessao' | 'recusada'`.
- `codigo(erro): string`: função pura que traduz os códigos do Firebase.

- [x] **1. Escrever os testes que falham:**

```js
test('códigos do Firebase viram os nossos', () => {
  const casos = {
    'auth/popup-closed-by-user': 'cancelado', 'auth/cancelled-popup-request': 'cancelado',
    'auth/popup-blocked': 'bloqueado', 'auth/network-request-failed': 'sem-rede',
    'auth/admin-restricted-operation': 'sem-autorizacao',
    'unavailable': 'sem-rede', 'unauthenticated': 'sem-sessao', 'permission-denied': 'recusada', 'x': 'outro',
  };
  for (const [de, para] of Object.entries(casos)) assert.equal(codigo({ code: de }), para);
});
test('importar nuvem.js não toca na rede', async () => { await import('../site/js/nuvem.js?x'); });
```

- [x] **2. Correr** `node --test testes/nuvem.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar.** Imports dinâmicos de `https://www.gstatic.com/firebasejs/${VERSAO}/firebase-{app,auth,firestore}.js`. Firestore sem cache própria, porque a fila é nossa. Em `entra`, depois da janela, ler `autorizados/{email}`; se não existir ou for recusado, apagar o utilizador acabado de criar, terminar a sessão e falhar com `sem-autorizacao`. Sem sessão, `enviaRegisto` e `trocaProgresso` falham com `sem-sessao` antes de irem à rede. O email nunca é guardado nem escrito na consola.
- [x] **4. Correr** `npm test`. Esperado: tudo passa.
- [x] **5. Preparar.**

### Tarefa 7: sincronização

> **Decisão:** um progresso de versão desconhecida na conta nunca é escrito por cima; a sincronização pára sem mexer em nada.

**Ficheiros:** criar `site/js/sincroniza.js`, `testes/sincroniza.test.js`; alterar `site/sw.js`.

**Consome:** `fila` (4), `trocaProgresso` e `enviaRegisto` (6), `junta`, `substitui` e `S` (2).

**Produz:** `sincroniza({ nuvem, fila, familia, modulo, le, grava, copia })` → `{ corre(): Promise<void>, estado(): { porEnviar: number, problema: null | 'sem-rede' | 'sem-sessao' } }`. `le()` devolve o progresso local, `grava(p)` substitui-o, `copia(p)` guarda `serra-copia` uma só vez. Duas chamadas ao mesmo tempo partilham a mesma execução.

- [x] **1. Escrever os testes que falham,** com uma nuvem falsa em memória:
  - `primeira vez: junta o progresso do aparelho ao da conta`: local com o dia `2026-12-24: [0]`, conta com `[3]` → os dois lados ficam com `[0, 3]`, e `copia` foi chamada antes de `grava`.
  - `sem rede: nada se perde`: `enviaRegisto` falha com `sem-rede` → `porEnviar === 1`, `problema === 'sem-rede'`, `corre()` não lança.
  - `uma série recusada não trava as outras`: `a` recusada, `b` aceite → fica só `a` na fila e `b` chegou.
  - `sessão terminada`: `sem-sessao` → `problema === 'sem-sessao'` e a fila intacta.
  - `resposta perdida`: a nuvem grava e falha com `sem-rede`; ao repetir, há uma só série com esse id.
  - `limpeza total noutro aparelho`: `apagadoEm: 500` e progresso remoto com `r: 500` → saem da fila as séries com `inicio < 500`, ficam as outras, e o progresso local fica como o remoto.
  - `duas chamadas seguidas enviam uma vez`.
- [x] **2. Correr** `node --test testes/sincroniza.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar** por esta ordem: `trocaProgresso`, `limpaAntes(apagadoEm)`, depois as séries uma a uma. Erros `sem-rede` e `sem-sessao` param a passagem; `recusada` passa à seguinte. O progresso local relê-se no momento de juntar, porque ela pode ter acabado uma série entretanto.
- [x] **4. Correr** `npm test`. Esperado: tudo passa.
- [x] **5. Preparar.**

### Tarefa 8: entrada e conta no aparelho

> **Decisões:** `estado().problema` também pode ser `outro` (a conta recusou o progresso), para nunca dizer «Tudo guardado» sem ser verdade. Até à tarefa 12, `#painel` é um ecrã simples com «Experimentar os jogos» e «Sair da conta». Sair da conta sem rede não é possível, porque a sessão da Google ficaria aberta.

**Ficheiros:** criar `site/js/conta.js`, `site/js/entrada.js`, `testes/conta.test.js`; alterar `site/index.html`, `site/js/app.js`, `site/js/casa.js` (`ver`), `site/js/pais.js`, `site/css/estilo.css`, `site/sw.js`.

**Consome:** `prepara`, `entra`, `sai` (6); `sincroniza` (7); `experimenta` (2).

**Produz:**
- `conta.js`: `leConta()`, `guardaConta({ uid, familia, papel, uso })`, `esqueceConta()`, com `uso: 'crianca' | 'painel' | null`; e `ecra(conta)` → `'entrada' | 'escolha' | 'home' | 'painel'`.
- `app.js`: `export const sinc` (ou `null`) e `export const agoraSincroniza = () => void`, que nunca lança.

- [x] **1. Escrever os testes que falham** para `ecra`: sem conta → `entrada`; conta estragada → `entrada`; criança → `home`; pai sem `uso` → `escolha`; pai com `painel` → `painel`; pai com `crianca` → `home`.
- [x] **2. Correr** `node --test testes/conta.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar a lógica e os ecrãs.** `#home` passa a começar escondido no HTML. Textos exatos:

| Situação | Texto |
|---|---|
| Entrada | «Olá! Entra para guardar a tua aventura.» / botão «Entrar com a Google» |
| Sem rede | «Precisas de internet só desta vez.» |
| Sem autorização | «Esta conta ainda não tem entrada na serra. Pede ajuda a um adulto.» |
| Janela bloqueada | «A janela da Google não abriu. Toca outra vez.» |
| Cancelado | volta ao ecrã inicial, sem mensagem |
| Escolha (pai) | «Para que é este aparelho?» / «Ver indicadores» / «Este aparelho é da criança» |
| Área dos pais | «Tudo guardado» · «Por enviar: 1 série» · «Por enviar: N séries» · «Entra outra vez para guardar o progresso.» com botão |
| Área dos pais | botão «Sair da conta»; junto ao nome: «Usa uma alcunha: fica guardada na conta.» |

  O botão de entrar só fica ativo depois de `prepara()`, para a janela abrir logo no toque. Até lá diz «A preparar…». «Sair da conta» tenta sincronizar primeiro; se houver séries por enviar, avisa e pede segundo toque, como já faz «Apagar todo o progresso». O progresso e a fila ficam no aparelho.
- [x] **4. Ligar a sincronização:** ao abrir, no evento `online`, e quando a página volta a ficar visível. Só com `uso` ou papel `crianca`. Depois de juntar, se a serra estiver visível, redesenhar com `home()`.
- [x] **5. Correr** `npm test`. Esperado: tudo passa.
- [x] **6. Verificar no Chrome a 360 px,** em claro e escuro: entrada, cancelar, sem rede, escolha do pai, e abrir já com conta e sem rede (a serra abre logo).
- [x] **7. Preparar.**

### Tarefa 9: registar as séries enquanto se joga

> **Decisões:** `jogar.js` recebe o registo por `liga(registo)`. O rascunho só existe com a página escondida; se já lá estiver o de outro separador, esse fecha primeiro como desistência. Uma dica que completa o jogo conta antes de a série fechar. No Cofre, as primeiras cinco tentativas falhadas não contam como erros, tal como já era.

**Ficheiros:** criar `site/js/registo.js`, `testes/registo.test.js`; alterar `site/js/jogar.js`, `site/js/app.js`, `site/sw.js`.

**Consome:** `relogio`, `nova`, `fecha` (3), `fila` (4), `agoraSincroniza` (8).

**Produz:** `registo({ armazem, fila, agora, novoId, aoFechar })` → `{ comeca({ jogo, nivel, modo }), mexeu(), erro(), dica(), toque(), acaba(), sai(), esconde(), mostra(), recupera() }`. `erro()` e `dica()` também contam como `mexeu()`. O rascunho vive em `serra-rascunho`. `novoId` é `crypto.randomUUID`.

- [x] **1. Escrever os testes que falham:**
  - `série completa`: `comeca`, `mexeu`, `erro`, `dica`, `acaba` → uma série com `completa: true, erros: 1, dicas: 1`, e `sai()` a seguir não cria outra.
  - `sair a meio`: `comeca`, `mexeu`, `sai` → `completa: false`.
  - `esconder e voltar é a mesma série`: um só registo, sem o tempo escondido.
  - `telemóvel fecha a aplicação`: `esconde`, e num registo novo sobre o mesmo armazém `recupera()` → uma desistência e o rascunho apagado.
  - `segundo separador ficou com o rascunho`: depois de `esconde`, outro registo faz `recupera()`; o primeiro faz `mostra`, `mexeu`, `acaba` → duas séries com ids diferentes, e a soma dos `ativo` não conta tempo repetido.
- [x] **2. Correr** `node --test testes/registo.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar.** Em `mostra()`, se o rascunho já não estiver no armazém, começa uma série nova com id novo e contagens a zero.
- [x] **4. Ligar em `jogar.js`:** `comeca` em `joga` (o nível é `X.l`); `mexeu` em cada toque num botão dentro de `#tab`; `erro` em `api.fail`; `dica` onde hoje sobe `X.di`; `acaba` em `fecha`; `sai` no botão «Sair». Em `app.js`: `toque` em `pointerdown` e `keydown`, `esconde`/`mostra` em `visibilitychange`, `esconde` em `pagehide`, `recupera` ao arrancar. Em `uso: 'painel'` nada é registado. Cada fecho chama `agoraSincroniza()`.
- [x] **5. Correr** `npm test`. Esperado: tudo passa.
- [x] **6. Verificar no Chrome:** uma série completa e uma abandonada de um jogo de escolha e de um de tabuleiro. Ver `serra-fila` com os valores certos.
- [x] **7. Preparar.**

### Tarefa 10: offline, documentação e publicação

> **Visto na tarefa 8:** o GitHub Pages deixa o navegador guardar os ficheiros 10 minutos. Logo a seguir a publicar pode haver mistura de versões, e agora isso dá um ecrã em branco, porque `#home` começa escondido. No `sw.js`, pedir os ficheiros do site com `cache: 'no-cache'`, também na instalação, e testar a passagem da versão publicada para a nova.

**Ficheiros:** alterar `site/sw.js`, `testes/offline.test.js`, `CLAUDE.md`, `README.md`.

- [x] **1. Escrever o teste que falha:** `sw.js` contém `/firebasejs/${VERSAO}/`, com a `VERSAO` importada de `firebase-config.js`.
- [x] **2. Implementar no `sw.js`:** guardar primeiro da cache os três ficheiros do Firebase dessa versão, só de `www.gstatic.com`. Tentar guardá-los na instalação **sem** a fazer falhar se não houver rede para eles. Os outros endereços externos continuam a passar ao lado. Mudar o nome da cache para `serra-v2`, porque o anterior apaga-se sozinho.
- [x] **3. Atualizar `CLAUDE.md` e `README.md`:** o Firebase é a única dependência externa; os módulos novos; como correr os testes das regras; onde fica o progresso; o guia.
- [x] **4. Correr** `npm test` e os testes de `firebase/`. Esperado: tudo passa.
- [ ] **5. O dono faz o passo 7 do guia:** regras coladas, contas autorizadas, criação de utilizadores desligada. Confirmar que uma conta não autorizada recebe a mensagem certa.
- [ ] **6. Verificar de ponta a ponta em `localhost`:** entrar, jogar, desligar a rede, jogar mais duas séries, recarregar offline, ligar a rede e ver as três séries na consola do Firebase, uma vez cada. Entrar noutro perfil do Chrome e ver o mesmo progresso.
- [ ] **7. Pedir autorização para commit e push,** acompanhar o deploy e repetir uma série no site publicado.

---

## Fase 3: painel do pai

### Tarefa 11: contas dos indicadores

> **Decisão:** sem `resumeSomas`. `resume` com `dias: null` serve para «Tudo».

**Ficheiros:** criar `site/js/indicadores.js`, `testes/indicadores.test.js`; alterar `site/sw.js`.

**Produz:**
- `resume(registos, { hoje, dias })`, que conta em `jogos` só os de `modulo: 'jogos'` e em `ativo` e `porDia` os de todos os módulos → `{ ativo, porDia: [{ dia, ativo }], jogos: [{ id, ativo, series, completas, semAjuda, erros, desistencias, ajuda }] }`. `semAjuda` é percentagem inteira das completas ou `null` sem completas; `erros` é a média por série com uma casa; `ajuda` é `completas >= 5 && semAjuda < 30`. `porDia` tem `dias` entradas, com zeros. Jogos por `ativo` e, em empate, por `series`, sempre do maior para o menor.
- `resumeSomas(linhas)`: a mesma forma para «Tudo», sem `porDia`, a partir de `[{ id, ativo, series, completas, limpas, erros }]`.
- `duracao(segundos)` → `'45 s'`, `'40 min'`, `'1 h 05 min'`, `'3 h'`.

- [x] **1. Escrever os testes que falham:** 7 dias dão 7 entradas, com a mudança de mês certa (`hoje: '2027-01-02'`); 5 completas com 1 limpa → `semAjuda: 20, ajuda: true`; 4 completas com 0 limpas → `ajuda: false`; 10 completas com 3 limpas → `ajuda: false`; só desistências → `semAjuda: null`; empate de tempo resolvido por número de séries; lista vazia; um registo de `modulo: 'lingua'` soma no tempo total e por dia, mas não aparece em `jogos`; jogo que já não existe em `G` não rebenta; as quatro durações acima.
- [x] **2. Correr** `node --test testes/indicadores.test.js`. Esperado: falha por módulo inexistente.
- [x] **3. Implementar.**
- [x] **4. Correr** `npm test`. Esperado: tudo passa.
- [x] **5. Preparar.**

### Tarefa 12: ecrã do painel

> **Decisões:** sem `leSomas` nem `firestore.indexes.json`: as somas no servidor pediam índices criados à mão, que o emulador não confirma, para poupar leituras que não fazem falta. `apagaTudo(familia, vazios, agora)` recebe o progresso limpo de cada módulo. Nos 30 dias só o maior valor vem escrito; os outros veem-se ao tocar na barra ou na tabela.

**Ficheiros:** criar `site/js/painel.js`, `firebase/firestore.indexes.json`; alterar `site/js/nuvem.js`, `site/js/app.js`, `site/index.html`, `site/css/estilo.css`, `site/sw.js`, `docs/firebase-guia.md`.

**Consome:** tarefa 11; `experimenta` (2).

**Produz em `nuvem.js`:** `leRegistos(familia, desdeDia)`, `leSomas(familia, ids)` (somas e contagens no servidor), `primeiroDia(familia)`, `leProgresso(familia, modulo)`, `leTudo(familia)` e `apagaTudo(familia)`. Esta grava primeiro `apagadoEm = agora` em cada módulo (nos jogos, com o progresso `{ ...novo(), t: agora, r: agora }`) e só depois apaga os registos em lotes, para poder ser repetida se falhar a meio.

- [x] **1. Implementar o ecrã** como no esboço do desenho: períodos «7 dias», «30 dias», «Tudo»; «Registo desde DD/MM/AAAA»; tempo total; barras por dia com os minutos escritos (não em «Tudo»); jogos com nível, séries, sem ajuda, erros por série, desistências e `treina`. O nível vem do progresso. «A precisar de ajuda» aparece por extenso.
- [x] **2. Estados:** a carregar; sem séries («Ainda não há séries neste período.»); sem internet («O painel precisa de internet.» com «Tentar outra vez»); sessão terminada (volta à entrada).
- [x] **3. Ações:** «Descarregar os dados» (JSON com progresso e séries); «Apagar tudo da conta», que pede para escrever `APAGAR`; «Experimentar os jogos» (`experimenta()`, com «Voltar ao painel»); «Mudar o uso deste aparelho»; «Sair da conta».
- [x] **4. Índices** que as somas pedirem: no ficheiro e no guia.
- [x] **5. Testar as somas e `apagaTudo` no emulador,** em `firebase/`: as somas batem certo com `resume` sobre as mesmas 30 séries; depois de `apagaTudo` há zero séries e `apagadoEm > 0`.
- [x] **6. Verificar no Chrome a 360 px e em ecrã largo,** com dados inventados no emulador, em claro e escuro. Confirmar que experimentar jogos não cria séries nem muda `serra`.
- [ ] **7. Correr todos os testes, pedir autorização para publicar** e confirmar no site com a conta do pai. «Apagar tudo» testa-se só no emulador, nunca nos dados reais.

---

## Fase 4: conquistas da criança

### Tarefa 13: recordes na caderneta

> **Decisão:** o nível `l` pode descer, por isso guarda-se também `max`, o nível mais alto a que já se jogou, e é esse que a caderneta mostra. As regras do Firestore não mudam.

**Ficheiros:** alterar `site/js/casa.js`, `site/js/progresso.js`, `site/css/estilo.css`, `testes/progresso.test.js`.

**Produz:** `conquistas(p)` → `[{ id, nivel, rec }]`, só com jogos que tenham pelo menos uma série feita, pela ordem de `IDS`.

- [x] **1. Escrever os testes que falham:** jogo por jogar não aparece; `rec: 0` aparece só com o nível; o resultado nunca contém `seg`.
- [x] **2. Correr** `npm test`. Esperado: falham.
- [x] **3. Implementar** na secção «A minha caderneta», por baixo dos cromos: ícone, nome, «Nível 2» e, com `rec > 0`, «Recorde: 4 séries seguidas sem ajuda» (singular: «1 série sem ajuda»). Sem conquistas, a lista não aparece.
- [x] **4. Correr** `npm test`. Esperado: tudo passa.
- [x] **5. Verificar no Chrome a 360 px,** e que falhar uma série não muda nada do que ela vê.
- [x] **6. Pedir autorização para publicar** e acompanhar o deploy.
