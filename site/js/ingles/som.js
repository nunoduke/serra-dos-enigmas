/**
 * Toca os sons do inglês, um de cada vez, num só elemento de áudio.
 * O ficheiro é lido inteiro antes de tocar: o Safari pede partes do ficheiro, que a cache não sabe dar.
 * `busca` é o `fetch`; `ficheiros` diz o ficheiro de cada id. Nada aqui lança.
 */
export const leitor = ({ audio, busca, ficheiros, limite = 10_000 }) => {
  const prontos = new Map(); // id: endereço em memória
  let acaba = () => {};

  const traz = async (id) => {
    if (prontos.has(id)) return;
    const r = await busca(`sons/${ficheiros[id]}`);
    if (!r.ok) throw new Error('som em falta');
    const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }));
    if (prontos.has(id)) URL.revokeObjectURL(url);
    else prontos.set(id, url);
  };
  const para = () => {
    acaba(false);
    audio.pause();
  };
  /** `true` quando chega ao fim; `false` se falhar, se o navegador não deixar ou se outro som o substituir. */
  const toca = (id, { devagar = false } = {}) => {
    para();
    if (!Object.hasOwn(ficheiros, id)) return Promise.resolve(false);
    return new Promise((resolve) => {
      let vivo = true;
      const fim = (bem) => {
        if (!vivo) return;
        vivo = false;
        clearTimeout(relogio);
        audio.onended = audio.onerror = audio.onpause = null;
        resolve(bem);
      };
      const relogio = setTimeout(para, limite);
      acaba = fim;
      const comeca = () => {
        if (!vivo) return;
        audio.onended = () => fim(true);
        audio.onerror = () => fim(false);
        // uma chamada, por exemplo, pára o som; no fim normal também há uma pausa, e essa não conta
        audio.onpause = () => audio.paused && !audio.ended && fim(false);
        // mudar o endereço repõe a velocidade por omissão
        audio.defaultPlaybackRate = devagar ? 0.75 : 1;
        audio.src = prontos.get(id);
        audio.playbackRate = audio.defaultPlaybackRate;
        audio.preservesPitch = true;
        audio.play().catch(() => fim(false));
      };
      // já preparado, começa dentro do próprio toque, que é quando o iPhone deixa
      if (prontos.has(id)) comeca();
      else traz(id).then(comeca, () => fim(false));
    });
  };
  return {
    toca,
    para,
    /** Vai buscar sons antes de serem precisos. O que falhar tenta-se outra vez ao tocar. */
    prepara: async (ids) => {
      await Promise.allSettled(ids.filter((id) => Object.hasOwn(ficheiros, id)).map(traz));
    },
  };
};
