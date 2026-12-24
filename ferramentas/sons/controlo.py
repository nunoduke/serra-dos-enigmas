"""Controlo automático dos sons: corta silêncios, iguala o volume e recusa o que não parece uma só palavra."""

import numpy as np

PAUSA = 0.16  # as consoantes como o «k» de «six» fecham menos do que isto
MAX_PALAVRA = 1.2
MAX_FRASE = 3.0
VOLUME = 3500
PICO = 30000


def niveis(x, taxa):
    """Volume de cada 20 ms, de 0 a 1, e quantas amostras tem cada um."""
    k = taxa // 50
    e = np.array([np.sqrt((x[i : i + k].astype(float) ** 2).mean()) for i in range(0, len(x) - k + 1, k)])
    m = e.max(initial=0)
    return (e / m if m > 50 else np.zeros(len(e))), k


def apara(x, taxa):
    """Corta os silêncios das pontas, suaviza-as e iguala o volume. Devolve o mesmo se só houver silêncio."""
    e, k = niveis(x, taxa)
    q = np.where(e > 0.02)[0]
    if not len(q):
        return x
    y = x[max(0, (q[0] - 3) * k) : (q[-1] + 6) * k].astype(float)
    n = taxa // 100
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    e, k = niveis(y, taxa)
    alto = np.concatenate([y[i * k : (i + 1) * k] for i in np.where(e > 0.2)[0]])
    return y * min(VOLUME / np.sqrt((alto**2).mean()), PICO / abs(y).max())


def controla(amostras, taxa, frase=False):
    """`None` se o som está bem, ou a razão da recusa."""
    e, k = niveis(amostras, taxa)
    q = np.where(e > 0.05)[0]
    if len(q) * k / taxa < 0.1:
        return 'não se ouve nada'
    dura = len(amostras) / taxa
    if dura > (MAX_FRASE if frase else MAX_PALAVRA):
        return f'dura {dura:.2f} s'
    if not frase and (np.diff(q) - 1).max(initial=0) * k / taxa >= PAUSA:
        return 'tem um segundo som depois de um silêncio'
    return None


def ultima(x, taxa):
    """O que vem depois da maior pausa: a última palavra de uma frase. Vazio se não houver pausa."""
    e, k = niveis(x, taxa)
    q = np.where(e > 0.05)[0]
    d = np.diff(q)
    if d.max(initial=0) * k / taxa < 0.08:
        return x[:0]
    i = d.argmax()
    return x[(q[i] + q[i + 1]) // 2 * k :]
