/**
 * Lista de jogos. Para juntar um jogo novo: cria o ficheiro nesta pasta,
 * importa-o aqui e acrescenta-o a JOGOS. O resto da aplicação adapta-se.
 */
import sequencias from './sequencias.js';
import intruso from './intruso.js';
import quadro from './quadro.js';
import balanca from './balanca.js';
import sudoku from './sudoku.js';
import caminho from './caminho.js';
import detetive from './detetive.js';
import cofre from './cofre.js';
import miradouro from './miradouro.js';
import mochila from './mochila.js';
import trilho from './trilho.js';

export const JOGOS = [sequencias, intruso, quadro, balanca, sudoku, caminho, detetive, cofre, miradouro, mochila, trilho];
export const G = Object.fromEntries(JOGOS.map((j) => [j.id, j]));
export const IDS = JOGOS.map((j) => j.id);
/** Jogos de escolha múltipla (sem `desenha`) e jogos com tabuleiro próprio. */
export const ESCOLHA = IDS.filter((id) => !G[id].desenha);
export const TABULEIRO = IDS.filter((id) => G[id].desenha);
export const icone = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true">${G[id].icone}</svg>`;
