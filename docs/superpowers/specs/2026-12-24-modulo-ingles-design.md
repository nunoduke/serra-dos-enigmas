# Módulo Inglês: desenho

Data: 2026-12-24. Estado: **aprovado** a 2026-12-24. **Construído e publicado.** Fica como registo das decisões; o estado atual está na [documentação técnica](../../tecnica.md).

Este repositório é público. Aqui, no código e nos testes não entram emails, nomes nem identificadores de contas.

## Intenção

A criança ainda não tem aulas de inglês. O módulo é o primeiro contacto com a língua: ouvir, reconhecer e dizer palavras do dia a dia, para chegar às aulas já à vontade com os sons.

O apoio à escola (português, matemática e o resto) é **outro módulo**, com desenho próprio mais tarde. Este documento substitui a ideia de um módulo único «Língua». O id `lingua` nunca chegou a ser usado.

## Objetivos

1. Ecrã «Olá! Onde vamos hoje?», com Jogos e Inglês.
2. Quatro temas, 12 lições de cerca de 5 minutos, 48 palavras e 24 frases.
3. Cada lição começa por rever palavras das anteriores.
4. Todo o inglês é ouvido, com uma só voz, igual em todos os aparelhos e também sem internet.
5. O pai vê no painel o tempo, as lições feitas e as palavras que estão a custar.

**Sinal de que resulta:** ao fim das 12 lições, dois terços das palavras estão em «já sabe» (definição abaixo).

## Fora desta versão

Escrever em inglês, gravar ou avaliar a pronúncia, gramática, histórias com o Pintas, módulo Escola, cromos ou arca ligados ao inglês, níveis de dificuldade, mais do que uma voz.

## O que seria um falhanço, mesmo a funcionar

- Ela ouvir uma palavra mal dita e aprendê-la assim.
- Conseguir acabar as lições sem ouvir, só a ler ou por exclusão.
- Sentir-se avaliada: notas, percentagens, palavras «esquecidas».
- Uma lição parar à espera da rede.
- Perder progresso dos jogos por causa deste módulo.

## Restrições

- Mantêm-se as regras do `CLAUDE.md`: pt-PT e «tu», frases curtas, nunca castigar, 44 px, 360 px, cor nunca como única pista, sem build, acaso só com `r`.
- As chaves e os ids existentes não mudam. O aparelho manda e a conta segue-o.
- Quem usa sem conta tem o módulo completo e não envia nem regista nada.
- Não se usa o microfone.

## Abordagens consideradas

**Organização das lições**

| Abordagem | A favor | Contra |
|---|---|---|
| **Caminho por temas, com revisão (escolhida pelo pai)** | Princípio, meio e fim; as palavras voltam | Criar temas, desenhos e sons um a um |
| Punhado de palavras por dia | Melhor para decorar, simples | Repetitivo, palavras soltas |
| Histórias com o Pintas | Divertido, frases em contexto | Muitos desenhos por pouco conteúdo |

**Som**

| Abordagem | A favor | Contra |
|---|---|---|
| **Voz gerada «cori», do Piper (escolhida pelo pai, depois de ouvir)** | Uma voz britânica para palavras e frases | Pode sair mal em palavras soltas: exige verificação |
| Gravações livres de pessoas | Voz humana | Vozes e sotaques misturados, frases em falta |
| Voz do aparelho | Nada para guardar | Qualidade varia; sem voz inglesa não funciona |

## Experiência

### Escolher o módulo

```
     Olá! Onde vamos hoje?

  [ Jogos ]          [ Inglês ]
  Serra dos Enigmas  Ouve e descobre

        Área dos pais
```

Aparece sempre que a aplicação abre no aparelho da criança, com ou sem conta. A saudação usa o nome que já existe. Dentro de cada módulo, um botão volta aqui.

### O caminho

As 12 lições estão numa só linha, agrupadas por tema. A seguinte está em destaque com o Pintas. **Uma lição abre quando a anterior acaba**, porque as frases usam palavras já dadas. Como uma lição acaba sempre, ninguém fica preso. As lições feitas podem repetir-se à vontade.

**Treinar:** a partir do fim do primeiro tema, um botão dá 8 perguntas só de revisão, as vezes que ela quiser. Fica disponível depois da última lição, para o módulo não acabar ali.

Por cima do caminho lê-se «Já descobriste 23 palavras». Conta as palavras já apresentadas, por isso nunca desce.

### Uma lição

| Passo | O que ela faz | Quantas vezes |
|---|---|---|
| 1. Lembras-te? | Ouve uma palavra antiga e escolhe o desenho entre 3 | até 4; na primeira lição não há |
| 2. Ouve | Vê o desenho, ouve a palavra e toca para ouvir outra vez | 4 |
| 3. Descobre | Ouve e escolhe o desenho entre 3 | 4, uma por palavra nova |
| 4. Repete | Ouve, diz em voz alta e carrega em «Já disse» | 4 |
| 5. Junta | Ouve uma frase e escolhe a cena entre 3 | 2 |

- **Ouvir outra vez** está sempre à vista, grande, e não conta como dica.
- **Palavra escrita:** só no passo 2, em inglês e português, depois de a ouvir. Nos passos 1, 3 e 5 não aparece nada escrito em inglês, para a resposta vir do som.
- **Se errar:** o cartão fica com ✕ e o Pintas diz que palavra era aquela: «Esse é o cão: *dog*. Ouve outra vez.» Tenta de novo, sem limite. Nas frases, só fica o ✕ e a frase ouve-se outra vez.
- **Dicas:** 1.ª, ouve mais devagar e uma frase que orienta («Repara em como a palavra começa.»); 2.ª, sai um dos desenhos errados; 3.ª, diz a palavra em português.
- **No passo 4** não há certo nem errado. Se ela não quiser falar, carrega na mesma.
- **No fim:** «Aprendeste 4 palavras», com os quatro desenhos para tocar e ouvir. Sem pontuação.
- **Volume:** no início da primeira lição, «Ouves o Pintas? Se não, aumenta o som.», com um botão para experimentar.

Sair a meio não guarda a lição como feita, mas o que ela acertou ou errou nas palavras conta para a revisão.

### Conteúdo

| Tema | Lição 1 | Lição 2 | Lição 3 | Frases |
|---|---|---|---|---|
| Animais | cat, dog, bird, fish | rabbit, frog, bear, horse | fox, owl, duck, cow | «It's a dog.» |
| Cores | red, blue, yellow, green | orange, black, white, pink | brown, purple, grey, rainbow | «It's a red fish.» |
| Números | one, two, three, four | five, six, seven, eight | nine, ten, eleven, twelve | «Three cats.» |
| Comida | apple, banana, bread, milk | water, egg, cheese, cake | soup, rice, carrot, strawberry | «I like milk.» |

- Cada lição tem 2 frases. Só usam palavras dessa lição ou de anteriores, com uma estrutura fixa por tema. As cenas são feitas com os desenhos das palavras (o peixe pintado de vermelho, três gatos), e as duas erradas mudam uma coisa só: um peixe azul, um pássaro vermelho.
- **Desenhos que se confundem** nunca aparecem na mesma pergunta: bird, duck e owl; milk e water; orange, red e brown; black, grey e purple.
- **Cores:** cada cartão tem o nome da cor em português, para não depender só da cor.
- **Números:** o cartão mostra o algarismo e a mesma quantidade de pedras.
- Raposa, coelho, mocho, rã, urso e pato já têm desenho. Os outros são SVG novos, no mesmo estilo; não se usam emojis, que mudam de aparelho para aparelho.

### Escolher o que rever

Cada palavra tem uma **força** de 0 a 3:

- acertar à primeira, sem dicas: mais 1, no máximo uma vez **por dia**, para medir memória e não repetição;
- errar: menos 1, no máximo uma vez por lição, nunca abaixo de 0.

O passo 1 escolhe as palavras com menos força; em empate, as que não aparecem há mais tempo. Não entram palavras da própria lição. «Já sabe» é força 2 ou mais: acertou em pelo menos dois dias diferentes. As frases contam para erros e dicas da lição, mas não mudam a força. A criança nunca vê a força.

As contas batem certo: 11 lições com 4 revisões dão 44 oportunidades, fora o «Treinar», e o objetivo pede 32 palavras.

## O que o pai vê

O título «Tempo a jogar» passa a «Tempo», com o total e o de cada módulo. As barras por dia somam tudo. Abaixo dos jogos, uma secção Inglês:

```
 Inglês                       48 min
 Lições feitas: 5 de 12
 Já sabe: 11 palavras    A aprender: 9
 A custar: owl (mocho), three (três)
```

- O tempo vem dos registos do período escolhido. As lições feitas e as palavras vêm do progresso atual.
- **A custar:** perguntada pelo menos 4 vezes, com metade ou mais de respostas erradas à primeira.
- «Descarregar os dados» e «Apagar tudo da conta» incluem o inglês.

Na Área dos pais: lições feitas, conselhos curtos (repetir com ela em voz alta; não corrigir a pronúncia a cada palavra) e o aviso de que o inglês precisa de som.

## Dados

**No aparelho**, chave nova `serra-ingles`:

```
{ v: 1, t, r,
  licoes: { 'animais-1': { n, t } },
  palavras: { cat: { f, d, v, e, t } } }
```

`n` vezes feita; `f` força; `d` dia em que a força subiu pela última vez; `v` vezes perguntada; `e` vezes errada à primeira; `t` última alteração; `r` última limpeza. Os ids das lições e das palavras não mudam depois de publicados.

**Juntar dois aparelhos:** em cada lição, o maior `n`; em cada palavra, a alterada mais recentemente. O que é anterior a uma limpeza sai. Horas mais de um dia no futuro valem 0, como nos jogos. Mesmo limite dos jogos: duas lições offline em dois aparelhos podem perder contagens de uma palavra.

**Na conta:** `familias/{f}/estado/ingles`, com a mesma forma `{ progresso, apagadoEm }`. Um registo por lição começada:

```
{ v: 1, modulo: 'ingles', dia, inicio, fim, ativo, completa,
  dados: { licao, erros, dicas } }
```

No «Treinar», `licao` é `rever-1`. Entrar e sair sem mexer não se regista. O tempo ativo segue a regra dos jogos.

**Regras de acesso:** `ingles` entra em `modulo()` e `dadosValidos()`, com `licao` a cumprir `^[a-z]{2,12}-[0-9]{1,2}$` e `erros` e `dicas` inteiros de 0 a 9999. O que hoje é aceite continua a ser. **Têm de estar na consola antes de publicar o site**; se não estiverem, o inglês funciona no aparelho e fica por enviar.

### O que muda no que já existe

| Hoje | Passa a |
|---|---|
| `sincroniza.js` usa `novo`, `valida` e `junta` dos jogos | Recebe-os; há uma sincronização por módulo, uma a seguir à outra, com a fila comum. Se a do inglês falhar, a dos jogos corre na mesma |
| `series.js` e `registo.js` só conhecem séries de jogo | Recebem o módulo e os `dados`; um rascunho antigo, já gravado, continua a ser recuperado |
| O painel só apaga `jogos` | Apaga os dois módulos com a mesma hora |
| `experimenta()` só protege os jogos | No aparelho do pai, o inglês também não fica gravado |
| «Apagar todo o progresso» | Apaga os jogos e o inglês, e diz isso |
| O código de «Mudar de aparelho» só leva os jogos | Leva também o inglês, num campo que as versões antigas ignoram |
| Quem entra vai direto para os jogos | Vai para a escolha do módulo |
| `esqueceLimpeza()` ao entrar numa conta só trata dos jogos | Trata dos dois; o inglês feito sem conta junta-se à conta |

Um painel aberto com a versão antiga só apaga os jogos. Resolve-se abrindo a aplicação duas vezes antes de apagar.

## Sons

### Como se fazem

1. Uma ferramenta em `ferramentas/sons/` lê a lista de palavras e frases e cria os áudios com o Piper e a voz «cori» (qualidade alta). Corre só no computador do pai; não faz parte do site nem do `npm test`.
2. **As palavras soltas são pedidas como «Red!»**, com maiúscula e ponto de exclamação. Na experiência, pedidas como «red.», saíram por vezes com sons a mais no fim.
3. **Controlo automático:** recusa e repete se durar demais ou tiver um segundo som depois de um silêncio. Corta silêncios e iguala o volume.
4. **Controlo de ouvido:** uma página local toca cada som, com «Está bem» e «Repetir». Só os aprovados pelo pai entram. São 72.
5. A lista de aprovados guarda a impressão digital de cada ficheiro. Um teste falha se faltar um som, se houver um por aprovar ou se um ficheiro mudar depois de aprovado.

Formato: MP3 mono, a cerca de 64 kbit/s, que toca em todos os navegadores. A «ouvir mais devagar» usa o mesmo ficheiro a 0,75 da velocidade, sem mudar o tom. No `README.md` ficam os créditos: Piper, voz «cori», gravações LibriVox em domínio público.

### Como chegam ao aparelho

As amostras têm entre 0,5 e 2 segundos, por isso os 72 sons devem ocupar **cerca de 0,5 MB**, menos do que se pensava. Assim, instalam-se com a aplicação e nenhuma lição espera pela rede:

- o nome de cada ficheiro inclui a sua impressão digital;
- ao instalar uma versão nova, o `sw.js` copia da cache anterior os sons que já lá estão e só descarrega os novos;
- a instalação continua a ser tudo ou nada.

Se um som falhar ao tocar (primeira visita, com a rede a cair), aparece «Toca para ouvir outra vez», sem falar de rede e sem contar como erro.

Quando os sons passarem de 3 MB, volta-se a decidir se devem ser descarregados por tema.

## Riscos e como se resolvem

| Risco | Resposta |
|---|---|
| Palavra mal dita passar | Dois controlos, e o pai pode mandar repetir uma palavra a qualquer altura |
| Telemóvel em silêncio | Experiência de som na primeira lição e botão de ouvir sempre à vista |
| Navegador que não toca sem um toque prévio | O som começa sempre depois de um toque; usa-se um só leitor |
| Desenho ambíguo | Lista de desenhos que não se juntam, testada; o pai vê todos antes de publicar |
| Estragar o progresso dos jogos | Chave separada; os testes atuais dos jogos passam sem alterações |
| Ela responder por exclusão | 3 opções baralhadas, e as erradas são palavras que já conhece ou da mesma lição |

## Fases

1. **Base para vários módulos:** sincronização, registo, regras, ecrã de escolha.
2. **Sons e desenhos:** ferramenta, 72 sons aprovados, desenhos.
3. **Lições:** caminho, os cinco passos, revisão, progresso.
4. **Painel e Área dos pais.**

Testam-se uma a uma e **publicam-se juntas**: um ecrã de escolha com uma só opção não serve para nada.

### O que o pai tem de fazer

- Autorizar o descarregamento do que falte para converter os sons em MP3.
- Ouvir e aprovar 72 sons (uns 15 minutos) e ver os desenhos.
- Colar as regras novas na consola do Firebase, antes de publicar.

## Testes

- `npm test`: conteúdo completo (cada palavra com desenho, tradução e som aprovado); frases só com palavras já dadas; em cada pergunta, uma única resposta certa e nenhum par que se confunde, em várias sementes; escolha da revisão; força; `valida` e `junta` do inglês; rascunho antigo recuperado; código antigo e novo; os testes atuais dos jogos.
- Offline: o `sw.js` lista todos os sons e reaproveita os da versão anterior.
- Emulador do Firebase: `ingles` aceite, campos a mais ou inválidos recusados, e tudo o que hoje passa continua a passar.
- Chrome a 360 px: lição completa, erro, dicas, sair a meio, sem internet, sem conta, e painel com os dois módulos.
- No telemóvel da criança: som, volume e aplicação instalada.

## Decisões propostas, para o pai confirmar

1. As lições abrem por ordem.
2. O inglês não dá cromos nem conta para a arca.
3. O ecrã de escolha aparece sempre ao abrir.
4. A lista de temas e palavras acima.

## Fica ao critério de quem constrói

Nomes de ficheiros e funções, desenho exato do caminho e dos cartões dentro do estilo atual, frases concretas dentro da estrutura de cada tema, limites do controlo automático e conversor de MP3.
