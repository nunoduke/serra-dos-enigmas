import unittest

import numpy as np

from controlo import apara, controla, ultima

TAXA = 22050


def som(s):
    return np.sin(np.arange(int(TAXA * s)) * 2 * np.pi * 220 / TAXA) * 9000


def silencio(s):
    return np.zeros(int(TAXA * s))


class Controlo(unittest.TestCase):
    def test_um_so_som_passa(self):
        self.assertIsNone(controla(som(0.5), TAXA))

    def test_segundo_som_depois_de_silencio(self):
        x = np.concatenate([som(0.3), silencio(0.3), som(0.2)])
        self.assertIn('segundo som', controla(x, TAXA))
        self.assertIsNone(controla(x, TAXA, frase=True))

    def test_fecho_curto_de_uma_consoante_passa(self):
        self.assertIsNone(controla(np.concatenate([som(0.3), silencio(0.1), som(0.1)]), TAXA))

    def test_silencio_total(self):
        for x in (silencio(0.5), silencio(0), som(0.01)):
            self.assertIsNotNone(controla(x, TAXA))

    def test_comprido_demais(self):
        self.assertIsNotNone(controla(som(1.3), TAXA))
        self.assertIsNone(controla(som(1.3), TAXA, frase=True))
        self.assertIsNotNone(controla(som(3.1), TAXA, frase=True))

    def test_apara_corta_silencios_e_iguala_o_volume(self):
        for volume in (0.1, 1, 3):
            y = apara(np.concatenate([silencio(0.5), som(0.5) * volume, silencio(0.5)]), TAXA)
            self.assertLess(len(y) / TAXA, 0.75)
            self.assertAlmostEqual(np.sqrt((y[TAXA // 5 : TAXA // 3] ** 2).mean()), 3500, delta=200)
            self.assertLessEqual(abs(y).max(), 30000)

    def test_ultima_fica_so_com_o_que_vem_depois_da_pausa(self):
        x = np.concatenate([silencio(0.2), som(0.4), silencio(0.04), som(0.2), silencio(0.14), som(0.3), silencio(0.4)])
        self.assertAlmostEqual(len(apara(ultima(x, TAXA), TAXA)) / TAXA, 0.45, delta=0.1)
        self.assertEqual(len(ultima(som(1), TAXA)), 0)


if __name__ == '__main__':
    unittest.main()
