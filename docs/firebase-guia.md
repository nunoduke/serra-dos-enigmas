# Guia do Firebase

O que o dono do projeto faz na consola. Demora cerca de 15 minutos. Os menus estão em inglês, como na documentação da Google. Se a consola estiver em português, a ordem é a mesma.

Este repositório é público: não escrevas aqui emails, nomes nem palavras-passe.

## Parte 1: antes do teste do login

### 1. Criar o projeto

1. Abre [console.firebase.google.com](https://console.firebase.google.com/) com a **tua** conta Google.
2. Carrega no botão para criar um projeto e chama-lhe **`serra-do-pintas`**. O identificador que aparece por baixo é público e **não se pode mudar depois**. Se já estiver ocupado, aceita a variação que a consola propuser. Este projeto serve para todos os módulos (Jogos, Inglês e os que vierem).
3. Se perguntar pela ajuda de IA (Gemini), podes desligar.
4. **Desliga o Google Analytics.** Não o usamos.
5. **Create project**. Fica no plano gratuito (Spark). Não é preciso cartão.

### 2. Ligar o login Google

1. **Security → Authentication**, e começa a configuração se for pedido.
2. Separador **Sign-in method**, escolhe **Google**, ativa e, se pedir, escolhe o teu email de suporte.
3. **Save**. Não ligues mais nenhum método.

### 3. Autorizar os endereços do site

1. Ainda em **Authentication**, abre **Settings → Authorized domains**.
2. Confirma que lá estão os dois, e acrescenta o que faltar:
   - `localhost`
   - o domínio do site publicado, sem `https://` e sem o que vem a seguir à barra

### 4. Criar a base de dados

1. **Databases & Storage → Firestore → Create database**.
2. Se perguntar a edição, escolhe **Standard**. Mantém o nome `(default)`.
3. Localização: **`europe-southwest1` (Madrid)**. **Não se pode mudar depois.** Confirma antes de avançar.
4. Escolhe **Production mode**, que começa por recusar tudo. Não escolhas «Test mode», que deixa qualquer pessoa ler e escrever.
5. **Create**.

### 5. Registar o site e copiar a configuração

1. Na página inicial do projeto, carrega no ícone **Web** (`</>`).
2. Nome: `Serra`. Não ligues o Firebase Hosting. **Register app**.
3. Copia os valores `apiKey`, `authDomain`, `projectId` e `appId`. Voltas a encontrá-los em **Settings → General → Your apps → Config**.
4. Põe-nos em `site/js/firebase-config.js`.

Estes quatro valores podem ser públicos: só identificam o projeto. Quem protege os dados são as regras de acesso. **Nunca partilhes** uma «service account», uma chave privada nem uma palavra-passe.

### 6. Family Link, se a conta da criança for gerida por ti

1. Na aplicação Family Link, escolhe a criança.
2. **Controlos → Definições da conta → Controlos para apps de terceiros**.
3. Vê que nível está escolhido. Não mudes já: primeiro vemos se o login funciona.

## Parte 2: antes de publicar o login

Só depois de o teste correr bem e de as regras estarem escritas.

1. **Firestore → Rules**: apaga o que lá está, cola todo o conteúdo de `firebase/firestore.rules` e carrega em **Publish**.
2. **Firestore → Data → Start collection**: chama-lhe `autorizados`. Cria um documento por conta, o teu e o da criança. Em **Document ID** põe o email completo, em minúsculas; não uses o ID automático.

   | Campo | Tipo | Valor |
   |---|---|---|
   | `familia` | string | um código à tua escolha, sem nomes, espaços nem barras, **exatamente igual** nos dois documentos |
   | `papel` | string | `crianca` ou `pai` |

3. Só depois de as duas contas terem entrado uma vez na aplicação: **Authentication → Settings → User actions**, e desliga a criação de contas pelos utilizadores.

## Parte 3: quando as regras mudam

Sempre que `firebase/firestore.rules` mudar, e **antes** de publicar o site.

1. Abre a consola com a tua conta e escolhe o projeto. Vai a **Firestore → Rules**.
2. Clica dentro da caixa do texto, seleciona tudo e apaga. Cola o conteúdo inteiro de `firebase/firestore.rules`.
3. Confirma que a primeira linha é `rules_version = '2';` e que não aparece nenhum erro a vermelho. Carrega em **Publish**.
4. As regras podem demorar uns minutos a chegar a todo o lado.

As contas e o progresso não são tocados. Para voltar atrás, a consola guarda o histórico das regras nesse mesmo ecrã.

## Parte 4: juntar outro pai ou mãe

Uma criança pode ter dois ou mais adultos, cada um com a sua conta Google. Não é preciso mudar regras nem publicar o site.

1. **Firestore → Data → `autorizados` → Add document**. Em **Document ID** põe o email completo dessa pessoa, em minúsculas.
2. Junta dois campos do tipo *string*: `familia`, com exatamente o mesmo código dos outros documentos, e `papel`, com o valor `pai`. Para a mãe também é `pai`: é só o nome técnico.
3. Se a criação de contas estiver desligada, liga-a em **Authentication → Settings → User actions**.
4. A pessoa abre o site no aparelho dela, entra com a sua conta e escolhe **«Ver indicadores»**. A opção «Este aparelho é da criança» não serve aqui: o que se jogasse ali contava como progresso da criança.
5. Depois de ela entrar, volta a desligar a criação de contas, se a tinhas desligada.

Todos têm os mesmos poderes: veem o histórico, podem descarregá-lo e podem apagar tudo da conta.

Para tirar o acesso a alguém, apaga o documento dessa pessoa em `autorizados`. O progresso da criança não é tocado.

## Fontes

- [Configurar um projeto Web](https://firebase.google.com/docs/web/setup)
- [Login Google](https://firebase.google.com/docs/auth/web/google-signin)
- [Criar o Firestore](https://firebase.google.com/docs/firestore/quickstart)
- [Chaves do Firebase](https://firebase.google.com/docs/projects/api-keys)
- [Apps de terceiros no Family Link](https://support.google.com/families/answer/9204736?hl=pt)
