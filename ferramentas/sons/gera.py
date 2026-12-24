"""Cria um candidato para cada som em falta. Nada entra no site sem ser ouvido e aprovado em aprova.py."""

import hashlib
import json
import subprocess
import sys
import threading
from pathlib import Path

import lameenc
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

from controlo import apara, controla, ultima

AQUI = Path(__file__).resolve().parent
CANDIDATOS = AQUI / 'candidatos'
TENTATIVAS = 8
# sozinhas não saem bem: tiram-se do fim de uma frase, onde a voz faz uma pausa antes
DA_FRASE = {'bread': 'I like bread.', 'egg': 'Look, egg.', 'five': 'Look, five!'}


def le_lista():
    r = subprocess.run(['node', str(AQUI / 'lista.mjs')], capture_output=True, check=True)
    return json.loads(r.stdout)


def nome(id_, dados):
    return f'{id_}-{hashlib.sha256(dados).hexdigest()[:8]}.mp3'


def candidato(id_):
    """O ficheiro à espera de aprovação, se houver."""
    # o id de uma palavra pode ser o começo de outro: a impressão digital tem sempre 8 letras
    return next(iter(sorted(CANDIDATOS.glob(f'{id_}-{"[0-9a-f]" * 8}.mp3'))), None)


def mp3(x, taxa):
    c = lameenc.Encoder()
    c.set_bit_rate(64)
    c.set_in_sample_rate(taxa)
    c.set_channels(1)
    c.set_quality(2)
    c.silence()
    return bytes(c.encode(x.astype('<i2').tobytes()) + c.flush())


class Gerador:
    def __init__(self, modelo):
        self.modelo, self.voz, self.tranca = modelo, None, threading.Lock()

    def cria(self, som):
        """Troca o candidato por um novo e devolve (ficheiro, segundos, recusas). Lança ValueError se nenhum servir."""
        with self.tranca:
            self.voz = self.voz or PiperVoice.load(self.modelo)
            # pedidas como «red.», as palavras soltas saem por vezes com sons a mais
            texto = som['en'] if som['frase'] else DA_FRASE.get(som['id'], som['en'].capitalize() + '!')
            recusas = []
            while len(recusas) < TENTATIVAS:
                partes = list(self.voz.synthesize(texto, syn_config=SynthesisConfig(length_scale=1.15)))
                taxa = partes[0].sample_rate
                x = np.concatenate([p.audio_int16_array for p in partes])
                x = apara(ultima(x, taxa) if som['id'] in DA_FRASE else x, taxa)
                razao = controla(x, taxa, som['frase'])
                if razao:
                    recusas.append(razao)
                    continue
                dados = mp3(x, taxa)
                CANDIDATOS.mkdir(exist_ok=True)
                velho = candidato(som['id'])
                novo = CANDIDATOS / nome(som['id'], dados)
                novo.write_bytes(dados)
                if velho and velho != novo:
                    velho.unlink()
                return novo, len(x) / taxa, recusas
            raise ValueError(f'{som["id"]}: {TENTATIVAS} tentativas recusadas ({"; ".join(sorted(set(recusas)))})')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) != 2:
        sys.exit('Uso: python gera.py <caminho da voz .onnx>')
    g, falhas = Gerador(sys.argv[1]), []
    for s in le_lista():
        if candidato(s['id']):
            continue
        try:
            f, dura, recusas = g.cria(s)
            print(f.name, f'{dura:.2f} s', f'recusas: {"; ".join(recusas)}' if recusas else '')
        except ValueError as e:
            falhas.append(str(e))
    sys.exit('\n'.join(falhas) or None)
