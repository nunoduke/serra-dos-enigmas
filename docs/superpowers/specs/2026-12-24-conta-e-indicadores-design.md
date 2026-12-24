# Conta Google, progresso na nuvem e indicadores: desenho

Data: 2026-12-24. Estado: **aprovado** a 2026-12-24, e ajustado no mesmo dia para vários módulos. **Construído e publicado.** Fica como registo das decisões; o estado atual está na [documentação técnica](../../tecnica.md).

Este repositório é público. Aqui, nas regras e nos testes não entram emails, nomes nem identificadores de contas.

## Intenção

Hoje o progresso vive em cada aparelho e guarda pouco: nível, séries feitas e desafios do dia. O pai quer:

- acompanhar a **aprendizagem** e o **tempo** de jogo da criança;
- dar à criança **conquistas** suas;
- ter o progresso ligado a uma conta, igual em todos os aparelhos.

## Módulos

A conta serve para mais do que jogos. A «Serra» é o mundo todo e o Pintas acompanha a criança em cada módulo:

- **Jogos** (`jogos`): a Serra dos Enigmas, tal como está. É o único módulo desta versão.
- **Inglês** (`ingles`): o primeiro contacto com o inglês. Tem [desenho próprio](2026-12-24-modulo-ingles-design.md). Substitui o módulo «Língua» aqui previsto; o apoio à escola será outro módulo.

Login, regras de acesso, tempo ativo e fila offline são comuns. O progresso e os dados de cada registo são de cada módulo. Enquanto só houver um módulo, a criança entra direta nos jogos; o ecrã «Olá! Onde vamos hoje?» nasce com o segundo.

O projeto Firebase é um só para todos, `serra-do-pintas`. O endereço do site e o repositório não mudam por agora.

## Objetivos

1. Entrada com conta Google antes dos jogos. A criança usa a sua própria conta.
2. Cada série jogada fica registada, com tempo ativo, erros e dicas.
3. O pai entra com a conta dele e vê os indicadores no aparelho dele.
4. A criança vê as suas conquistas na caderneta.
5. Tudo continua a funcionar sem internet depois da primeira entrada.

## Fora desta versão

O módulo Língua e o ecrã de escolha de módulos, avisos e limites de tempo, resumo semanal, comparação entre meses, medalhas e cromos novos, mais do que uma criança, registo aberto a outras famílias.

## O que seria um falhanço, mesmo a funcionar

- A criança ver um relógio, um contador de tempo ou uma perda («perdeste a sequência»).
- Um jogo esperar pela rede para abrir ou avançar.
- Perder progresso que já existe.
- Alguém fora da família conseguir ler ou escrever os dados.

## Restrições

- Mantêm-se as regras do `CLAUDE.md`: textos em pt-PT, nunca castigar, 44 px, 360 px, sem build.
- A chave `serra` e os ids dos jogos não mudam.
- O site continua no GitHub Pages. Firebase no plano gratuito (Spark).
- O Firebase passa a ser a única dependência externa do site. `CLAUDE.md` e `README.md` são atualizados nessa altura, porque dizem que não há dependências, servidor nem contas.

## Abordagens consideradas

| Abordagem | A favor | Contra |
|---|---|---|
| **Firebase (escolhida pelo pai)** | Login Google incluído, sem servidor para manter, gratuito a esta escala | Sem SQL, dependência da Google |
| Supabase | PostgreSQL, indicadores em SQL | O plano gratuito pausa após uma semana com pouca atividade |
| Servidor próprio em Java | Controlo total | Alojar, atualizar, proteger e fazer cópias |

## Experiência

### Entrada

```
        Serra dos Enigmas
          (o Pintas)
   Olá! Entra para guardar
        a tua aventura.
     [ Entrar com a Google ]
```

- Aparece só enquanto o aparelho não tiver uma conta aceite. Depois a aplicação abre logo na serra, com ou sem rede.
- Primeira vez sem internet: «Precisas de internet só desta vez.»
- Conta sem autorização: «Esta conta ainda não tem entrada na serra. Pede ajuda a um adulto.» A sessão é terminada e nada é guardado.
- «Sair da conta» fica na Área dos pais, atrás da pergunta que já existe.

### Jogar sem conta (acrescentado depois)
O ecrã de entrada tem também «Jogar sem conta», que funciona mesmo que o Firebase não carregue. O progresso fica só no aparelho: nada é enviado nem registado, e por isso não há painel. Na Área dos pais, «Entrar com a Google» volta ao ecrã de entrada e o progresso do aparelho junta-se à conta.

### Conta da criança

Joga como hoje. Na primeira entrada, o progresso do aparelho junta-se ao da conta.

Se a rede falhar, não aparece nenhum aviso à criança. A Área dos pais mostra «Tudo guardado» ou «Por enviar: 3 séries».

### Conta do pai

Depois de entrar, escolhe uma vez por aparelho:

- **Ver indicadores:** abre o painel. Se quiser experimentar jogos a partir daqui, nada é registado.
- **Este aparelho é da criança:** o aparelho comporta-se como se ela tivesse entrado. É o plano B, caso a Google não deixe a conta dela entrar.

### Painel do pai

```
 Últimos 7 dias | 30 dias | Tudo
 Tempo a jogar      3 h 20 min
 Por dia            S T Q Q S S D  (barras com minutos)
 Mais jogados       Sudoku 1 h 05 · Cofre 40 min · ...

 Jogo           Nível  Séries  Sem ajuda  Erros/série  Desistências
 O Miradouro      2      14       64 %        1,2           1
 O Cofre          1       6       17 %        3,5           4   <- a precisar de ajuda
```

- Quando houver mais do que um módulo, o painel mostra o tempo total e o de cada módulo, e os indicadores próprios de cada um em separado.
- Cada jogo mostra também o que treina (o campo `treina` já existe).
- «A precisar de ajuda»: pelo menos 5 séries no período e menos de 30 % sem ajuda. Contam todas as séries, também as desistências. É texto e não só cor.
- Botões «Descarregar os dados» (JSON) e «Apagar tudo da conta», este com confirmação.

### Conquistas da criança

Na caderneta, por jogo: nível mais alto a que já chegou, mesmo que o atual desça, e **maior sequência de séries sem erros nem dicas**. Mostra-se só o recorde, nunca a sequência atual nem quando acaba.

## Definições dos indicadores

| Termo | Definição |
|---|---|
| Série | De entrar num jogo até acabar (3 rondas ou 1 tabuleiro) ou sair |
| Tempo ativo | Só dentro de um jogo, com a página visível. Pára após 2 minutos sem toques nem teclas e retoma no toque seguinte |
| Dia | Data local do aparelho no início da série |
| Desistência | Série com pelo menos uma resposta, erro ou dica que não chegou ao fim. Sem nenhuma interação, não se regista |
| Sem ajuda | Série completa, sem erros nem dicas (igual a `limpo` em `jogar.js`) |
| Mais jogados | Por tempo ativo; em empate, por número de séries |

O tempo anterior a esta versão não existe e não se estima. O painel diz desde quando há registo.

## Dados (Cloud Firestore)

Região `europe-southwest1` (Madrid). **Não pode ser mudada depois de criada.**

- `autorizados/{email}`: `{ familia, papel: 'crianca' | 'pai' }`. Criado à mão na consola. É o único sítio da base de dados com emails.
- `familias/{familia}/estado/{modulo}`: `{ progresso, apagadoEm }`. Em `jogos`, `progresso` é o objeto que hoje está em `serra`, sempre passado por `valida`. `apagadoEm` é a hora da última limpeza total.
- `familias/{familia}/registos/{id}`: um registo de atividade, que nunca se altera. Nos jogos, um registo é uma série.

```
{ v: 1, modulo: 'jogos', dia: 'AAAA-MM-DD',
  inicio, fim, ativo (segundos), completa,
  dados: { jogo, nivel, modo: 'dia'|'sem'|'tre', erros, dicas } }
```

O que está fora de `dados` é igual em todos os módulos, e é o que permite somar o tempo por dia numa só leitura. `dados` é de cada módulo. Um módulo novo acrescenta o seu nome e a validação dos seus `dados` nas regras; o que já está gravado não muda.

O nome da saudação já faz parte do progresso e passa a ir para a conta. Na Área dos pais recomenda-se uma alcunha.

### Regras de acesso

- Só contas com email verificado e com documento em `autorizados`. Cada conta lê só o seu documento, e ninguém o altera pela aplicação.
- Criança e pai leem e escrevem o progresso da sua família e criam registos, só dos módulos conhecidos. Os registos não se alteram; a única escrita aceite sobre uma que já existe é outra exatamente igual, para um envio repetido não dar erro.
- Só o pai lê e apaga registos.
- Campos, tipos e limites são validados nas regras.
- O resto é recusado.
- Depois de criadas as contas da família, desliga-se o registo de novos utilizadores nas definições do Firebase Authentication.

O login não esconde os jogos: o código do site é público. O que fica protegido são os dados.

A configuração web do Firebase, incluindo a `apiKey`, pode estar no repositório: a Google documenta que só identifica o projeto. A chave fica restrita às APIs do Firebase, e os domínios autorizados são só o do site e `localhost`.

## Funcionamento offline

O aparelho manda e a nuvem segue-o:

1. Os jogos leem e escrevem `serra` no localStorage, como hoje.
2. Ao acabar ou abandonar uma série, ela entra numa fila local (`serra-fila`), com um id gerado no aparelho.
3. A fila é enviada ao acabar uma série, ao abrir a aplicação e quando a rede volta. Só sai da fila depois de confirmada. Repetir o envio não duplica, porque o id é o mesmo.
4. O progresso é lido, junto com `junta` e escrito nos dois lados.
5. O Firebase é carregado depois de o ecrã estar pronto, por `import()`. Se falhar, joga-se na mesma.
6. O `sw.js` passa a guardar também os ficheiros do Firebase, com versão fixa, só do endereço da Google de onde vêm. Cada publicação tem a sua cache, instalada por inteiro ou não instalada, e o site abre dela sem esperar pela rede.

Quando a página fica escondida, a série em curso guarda-se num rascunho local. Se a criança voltar, continua a mesma série. Se o telemóvel tiver fechado a aplicação, o rascunho passa a desistência na abertura seguinte. Nunca dá dois registos.

O painel do pai precisa de internet. Sem ela, diz isso mesmo.

### Alterações ao progresso guardado

- `jogos[id]` ganha `seg` (sequência atual sem ajuda) e `rec` (recorde). `valida` aceita-os e usa 0 quando faltam, para os códigos antigos continuarem a servir. Em `junta`, `rec` fica com o maior dos dois.
- `up` não serve para isto: volta a zero quando se sobe de nível.
- O que se jogou depois de uma limpeza, num aparelho que ainda não soube dela, fica. No próprio dia e semana da limpeza, só se tudo nesse aparelho for posterior.
- Uma limpeza feita sem conta não passa para a conta em que se entra depois, e um código colado nunca apaga nada.
- O nome tem hora própria (`nt`): ganha a última mudança, também quando é apagado.
- Um jogo com hora mais de um dia no futuro vem de um relógio errado e perde para os outros.
- «Apagar tudo da conta» deita fora também a cópia de segurança (`serra-copia`) de cada aparelho.
- Ao gravar, junta-se primeiro o que outra janela tenha gravado.
- Limite conhecido: se dois aparelhos jogarem offline o mesmo jogo, `junta` fica com o mais recente e `ok`/`lim` podem perder contagens. O painel usa as séries, que não têm esse problema.
- «Apagar todo o progresso» na Área dos pais continua a repor níveis e desafios e mantém o histórico de séries. Só «Apagar tudo da conta», no painel, apaga também as séries. Fica gravada na conta a hora dessa limpeza, e cada aparelho deita fora as séries por enviar e o progresso anteriores a ela, para nada voltar a aparecer.

## Privacidade

- O consentimento é do pai, que cria o projeto, autoriza as contas e pode exportar e apagar.
- Os dados de jogo ficam em Madrid. **O Firebase Authentication trata os dados de login (email, endereço IP, tipo de navegador) só nos Estados Unidos.**
- Sem Analytics, publicidade nem outros serviços do Firebase.
- Do perfil Google usa-se só o email, para autorizar. Nome e fotografia não são guardados por nós.

## Riscos e como se resolvem

| Risco | Resposta |
|---|---|
| A Google não deixar a conta da criança entrar | Testar antes de tudo (fase 0). Se falhar, plano B |
| Janela de login bloqueada no telemóvel ou na aplicação instalada | Usa-se `signInWithPopup`, porque o login por redirecionamento precisa de trabalho extra fora do Firebase Hosting. Testar nos dois modos na fase 0 |
| Perder o progresso atual | Teste automático de junção e cópia em `serra-copia` antes da primeira sincronização |
| Passar o limite gratuito | «7» e «30 dias» leem só esse período. «Tudo» lê todos os registos: com 10 séries por dia são cerca de 3 650 por ano, e o limite é de 50 000 leituras por dia |

## Fases

Cada uma termina publicada e testada.

0. **Teste do login.** Página à parte, descartável, sem guardar dados: a conta da criança entra, no telemóvel dela, no Chrome e na aplicação instalada? Decide entre plano A e plano B.
   **Resultado (2026-12-24): plano A.** A conta da criança entra no Chrome e na aplicação instalada, a janela da Google volta sozinha à aplicação e a sessão mantém-se. A aplicação instalada partilha a sessão com o Chrome.
1. **Conta e progresso.** Entrada, regras de acesso, sincronização e offline.
2. **Registo das séries.** Tempo ativo, erros, dicas e desistências, com fila offline.
3. **Painel do pai.**
4. **Conquistas da criança.**

As fases 1 e 2 saem juntas, se possível: cada dia sem a 2 é histórico que não se recupera.

### O que o pai tem de fazer (com guia passo a passo)

Criar o projeto Firebase, ligar o login Google, criar a base de dados em Madrid, autorizar as duas contas, confirmar a definição de apps de terceiros no Family Link e, no fim, desligar o registo de novos utilizadores.

## Testes

- Com `npm test`, sem browser: relógio de tempo ativo (com tempo simulado), fila offline, envio repetido, `valida` e `junta` com campos novos e antigos, cálculo dos indicadores.
- Regras de acesso, no emulador do Firebase: sem login, conta não autorizada, outra família, criança a tentar ler registos, registo alterado, campos inválidos, módulo desconhecido. As ferramentas ficam numa pasta própria (`firebase/`), para o site continuar sem dependências de npm.
- No Chrome, a 360 px: entrada, série completa, série abandonada, sem rede e regresso da rede, painel, e abrir já offline.

## Decisões propostas e aceites

1. Tempo parado após 2 minutos sem toques.
2. O tempo só aparece na conta do pai, nem sequer na Área dos pais do aparelho da criança.
3. «A precisar de ajuda» abaixo de 30 % sem ajuda, com 5 ou mais séries.
4. O recorde é por jogo.
5. O progresso já guardado no aparelho da criança passa para a conta dela; o que estiver no aparelho do pai não passa.

## Fica ao critério de quem constrói

Nomes de ficheiros e módulos novos, versão do Firebase, versão completa ou reduzida da biblioteca do Firestore, aspeto do painel dentro do estilo atual, índices e forma de paginar.
