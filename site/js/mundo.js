import { $ } from './util.js';
import { home, ver } from './casa.js';
import { corpo } from './desenhos.js';
import { caminho } from './ingles/ecra.js';
import { S } from './progresso.js';

/** O primeiro ecrã no aparelho da criança: escolher entre os jogos e o inglês. */
export const mundo = () => {
  ver('mundo');
  $('mola').textContent = `Olá${S.nome ? `, ${S.nome}` : ''}! Onde vamos hoje?`;
  $('mpintas').innerHTML = corpo;
};
$('mjogos').onclick = () => home();
$('mingles').onclick = () => caminho();
for (const b of ['hmundo', 'cmundo']) $(b).onclick = () => mundo();
