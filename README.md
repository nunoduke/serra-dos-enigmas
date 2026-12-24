# Serra dos Enigmas

Nove jogos de lógica para crianças, em português de Portugal: quatro desafios por dia, uma arca por semana, que abre com 20 desafios feitos, e treino livre. Funciona no telemóvel, tablet e computador, e offline depois da primeira visita. Joga-se com uma conta Google autorizada ou sem conta.

## Correr localmente

    npm start    # http://localhost:8000
    npm test

As regras de acesso testam-se à parte, no emulador do Firebase (precisa de Java 21 ou mais recente):

    cd firebase
    npm ci
    npm test

## Publicar

Cada push para `main` corre os testes, incluindo os das regras, e publica `site/` no GitHub Pages. As regras não são publicadas: colam-se na consola do Firebase, como explica o [guia](docs/firebase-guia.md). Uma única vez, em **Settings → Pages**, escolher **Source: GitHub Actions**.

## Progresso

Quem joga sem conta tem o progresso só no navegador do aparelho, e nada é enviado. Com conta, fica também no navegador e é copiado para a conta (Cloud Firestore, em Madrid), por isso passa sozinho para os outros aparelhos. Sem internet joga-se na mesma, e o que faltar é enviado depois. Cada série jogada também fica registada: jogo, nível, tempo ativo, erros e dicas. Só as contas autorizadas pelo dono do projeto têm acesso. O pai vê os indicadores no aparelho dele, onde também pode descarregar ou apagar todos os dados.

As regras do projeto e a forma de juntar jogos estão em `CLAUDE.md`.
