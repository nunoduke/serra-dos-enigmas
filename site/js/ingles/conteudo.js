/** O que se aprende no inglês. Os ids das palavras e das lições estão gravados no progresso: não mudam. */

/** `o` é o artigo em português, ou nada nas cores e nos números. */
const p = (pt, o = '') => ({ pt, o });
export const PALAVRAS = {
  cat: p('gato', 'o'),
  dog: p('cão', 'o'),
  bird: p('pássaro', 'o'),
  fish: p('peixe', 'o'),
  rabbit: p('coelho', 'o'),
  frog: p('rã', 'a'),
  bear: p('urso', 'o'),
  horse: p('cavalo', 'o'),
  fox: p('raposa', 'a'),
  owl: p('mocho', 'o'),
  duck: p('pato', 'o'),
  cow: p('vaca', 'a'),
  red: p('vermelho'),
  blue: p('azul'),
  yellow: p('amarelo'),
  green: p('verde'),
  orange: p('cor de laranja'),
  black: p('preto'),
  white: p('branco'),
  pink: p('cor-de-rosa'),
  brown: p('castanho'),
  purple: p('roxo'),
  grey: p('cinzento'),
  rainbow: p('arco-íris', 'o'),
  one: p('um'),
  two: p('dois'),
  three: p('três'),
  four: p('quatro'),
  five: p('cinco'),
  six: p('seis'),
  seven: p('sete'),
  eight: p('oito'),
  nine: p('nove'),
  ten: p('dez'),
  eleven: p('onze'),
  twelve: p('doze'),
  apple: p('maçã', 'a'),
  banana: p('banana', 'a'),
  bread: p('pão', 'o'),
  milk: p('leite', 'o'),
  water: p('água', 'a'),
  egg: p('ovo', 'o'),
  cheese: p('queijo', 'o'),
  cake: p('bolo', 'o'),
  soup: p('sopa', 'a'),
  rice: p('arroz', 'o'),
  carrot: p('cenoura', 'a'),
  strawberry: p('morango', 'o'),
};
/** Desenhos parecidos: nunca aparecem na mesma pergunta. */
export const CONFUNDEM = [
  ['bird', 'duck', 'owl'],
  ['milk', 'water'],
  ['orange', 'red', 'brown'],
  ['black', 'grey', 'purple'],
];
/**
 * Uma cena é `{ que, cor?, n?, gosta? }`: um animal ou comida, com uma cor, em certa quantidade, ou de que o Pintas gosta.
 * As erradas mudam uma coisa só, para a resposta vir do que se ouve.
 */
const f = (en, pt, cena, ...trocas) => ({ en, pt, cena, erradas: trocas.map((t) => ({ ...cena, ...t })) });
const licao = (palavras, a, b) => ({ palavras: palavras.split(' '), frases: [a, b] });
const T = [
  [
    'animais',
    'Animais',
    licao(
      'cat dog bird fish',
      f("It's a cat.", 'É um gato.', { que: 'cat' }, { que: 'dog' }, { que: 'bird' }),
      f("It's a fish.", 'É um peixe.', { que: 'fish' }, { que: 'bird' }, { que: 'cat' }),
    ),
    licao(
      'rabbit frog bear horse',
      f("It's a frog.", 'É uma rã.', { que: 'frog' }, { que: 'rabbit' }, { que: 'bear' }),
      f("It's a horse.", 'É um cavalo.', { que: 'horse' }, { que: 'bear' }, { que: 'dog' }),
    ),
    licao(
      'fox owl duck cow',
      f("It's an owl.", 'É um mocho.', { que: 'owl' }, { que: 'fox' }, { que: 'cow' }),
      f("It's a cow.", 'É uma vaca.', { que: 'cow' }, { que: 'duck' }, { que: 'fox' }),
    ),
  ],
  [
    'cores',
    'Cores',
    licao(
      'red blue yellow green',
      f("It's a red fish.", 'É um peixe vermelho.', { que: 'fish', cor: 'red' }, { cor: 'blue' }, { que: 'bird' }),
      f("It's a yellow bird.", 'É um pássaro amarelo.', { que: 'bird', cor: 'yellow' }, { cor: 'green' }, { que: 'cat' }),
    ),
    licao(
      'orange black white pink',
      f("It's a black cat.", 'É um gato preto.', { que: 'cat', cor: 'black' }, { cor: 'white' }, { que: 'dog' }),
      f("It's a white rabbit.", 'É um coelho branco.', { que: 'rabbit', cor: 'white' }, { cor: 'pink' }, { que: 'fish' }),
    ),
    licao(
      'brown purple grey rainbow',
      f("It's a brown bear.", 'É um urso castanho.', { que: 'bear', cor: 'brown' }, { cor: 'white' }, { que: 'horse' }),
      f("It's a grey horse.", 'É um cavalo cinzento.', { que: 'horse', cor: 'grey' }, { cor: 'yellow' }, { que: 'rabbit' }),
    ),
  ],
  [
    'numeros',
    'Números',
    licao(
      'one two three four',
      f('Two dogs.', 'Dois cães.', { que: 'dog', n: 2 }, { n: 4 }, { que: 'cat' }),
      f('Three cats.', 'Três gatos.', { que: 'cat', n: 3 }, { n: 1 }, { que: 'bird' }),
    ),
    licao(
      'five six seven eight',
      f('Five frogs.', 'Cinco rãs.', { que: 'frog', n: 5 }, { n: 8 }, { que: 'fish' }),
      f('Six ducks.', 'Seis patos.', { que: 'duck', n: 6 }, { n: 3 }, { que: 'bear' }),
    ),
    licao(
      'nine ten eleven twelve',
      f('Nine cows.', 'Nove vacas.', { que: 'cow', n: 9 }, { n: 12 }, { que: 'fox' }),
      f('Ten birds.', 'Dez pássaros.', { que: 'bird', n: 10 }, { n: 7 }, { que: 'cat' }),
    ),
  ],
  [
    'comida',
    'Comida',
    licao(
      'apple banana bread milk',
      f('I like apples.', 'Gosto de maçãs.', { que: 'apple', gosta: true }, { que: 'bread' }, { que: 'milk' }),
      f('I like milk.', 'Gosto de leite.', { que: 'milk', gosta: true }, { que: 'banana' }, { que: 'apple' }),
    ),
    licao(
      'water egg cheese cake',
      f('I like cheese.', 'Gosto de queijo.', { que: 'cheese', gosta: true }, { que: 'egg' }, { que: 'apple' }),
      f('I like cake.', 'Gosto de bolo.', { que: 'cake', gosta: true }, { que: 'water' }, { que: 'banana' }),
    ),
    licao(
      'soup rice carrot strawberry',
      f('I like soup.', 'Gosto de sopa.', { que: 'soup', gosta: true }, { que: 'carrot' }, { que: 'bread' }),
      f('I like strawberries.', 'Gosto de morangos.', { que: 'strawberry', gosta: true }, { que: 'rice' }, { que: 'cheese' }),
    ),
  ],
];
export const TEMAS = T.map(([id, nome, ...ls]) => ({
  id,
  nome,
  licoes: ls.map((l, i) => ({
    id: `${id}-${i + 1}`,
    palavras: l.palavras,
    frases: l.frases.map((x, k) => ({ id: `${id}-${i + 1}-${'ab'[k]}`, ...x })),
  })),
}));
export const LICAO = Object.fromEntries(TEMAS.flatMap((t) => t.licoes.map((l) => [l.id, l])));
/** Todas as lições, pela ordem em que abrem. */
export const ORDEM = Object.keys(LICAO);
