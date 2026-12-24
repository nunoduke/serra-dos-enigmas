# Serra dos Enigmas

Jogos de lógica e primeiras palavras de inglês para crianças a partir dos 7 anos, em português de Portugal.

**[Jogar agora](https://nunoduke.github.io/serra-dos-enigmas/)**, no telemóvel, no tablet ou no computador.

![Quatro ecrãs: escolher entre jogos e inglês, o mapa da serra, o caminho das lições e uma pergunta](docs/imagens/ecras.png)

## O que tem

- **Jogos:** onze jogos de lógica, com quatro desafios por dia, uma arca por semana e treino livre. A dificuldade ajusta-se a cada criança.
- **Inglês:** 12 lições curtas, com 48 palavras para ouvir, descobrir e repetir.
- **Para os pais:** conselhos para ajudar sem dar a resposta e, com conta, um painel com o tempo e a evolução.

Não há vidas, contagem decrescente nem publicidade, e faltar um dia não faz perder nada. Depois da primeira visita, funciona também sem internet.

Pode jogar-se sem conta, e aí nada sai do aparelho. Com uma conta Google autorizada pelo dono do projeto, o progresso passa sozinho para os outros aparelhos. Vê [que dados são guardados](docs/funcional.md#que-dados-são-guardados).

## Correr no computador

Precisa de Node 22 ou mais recente e de Python 3. Não há nada para instalar nem compilar.

```sh
npm start    # http://localhost:8000
npm test
```

É um site estático, em JavaScript sem framework, com o Firebase para o login e o progresso na conta. Cada push para `main` corre os testes e publica no GitHub Pages.

## Documentação

| Documento | Para quê |
|---|---|
| [Funcional](docs/funcional.md) | O que a aplicação faz: jogos, inglês, Área dos pais, painel e dúvidas comuns |
| [Técnica](docs/tecnica.md) | Como está construída: dados, sincronização, segurança, testes e publicação |
| [Guia do Firebase](docs/firebase-guia.md) | O que o dono do projeto faz na consola |
| [Sons do inglês](ferramentas/sons/README.md) | Como se criam e aprovam os sons |
| [CLAUDE.md](CLAUDE.md) | Regras do código, e como juntar um jogo, uma lição ou um módulo |

## Licença

O código, os desenhos, os textos e os sons têm a [licença MIT](LICENSE): podes usá-los e mudá-los, desde que mantenhas o aviso de autoria.

As fontes de letra são de outros autores e mantêm a sua licença, a SIL Open Font License 1.1: [Andika](site/fontes/LICENCA-andika.txt) e [Grandstander](site/fontes/LICENCA-grandstander.txt).

## Créditos

A voz do inglês é gerada: voz «cori» do [Piper](https://github.com/OHF-Voice/piper1-gpl), treinada com gravações do LibriVox em domínio público. Cada som foi ouvido e aprovado antes de entrar.
