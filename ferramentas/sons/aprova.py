"""Página local para ouvir e aprovar os sons. Só os aprovados são copiados para site/sons/."""

import json
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from gera import AQUI, Gerador, candidato, le_lista, nome

PORTA = 8012
SITE = AQUI.parent.parent / 'site'
PASTA = SITE / 'sons'
LISTA_JS = SITE / 'js/ingles/sons.js'
SW = SITE / 'sw.js'
LISTA = le_lista()
POR_ID = {s['id']: s for s in LISTA}


def aprovado(id_):
    return next(iter(sorted(PASTA.glob(f'{id_}-{"[0-9a-f]" * 8}.mp3'))), None)


def escreve_listas():
    """Refaz `sons.js` e a lista do `sw.js` a partir do que está em site/sons/."""
    feitos = [(s['id'], f.name) for s in LISTA if (f := aprovado(s['id']))]
    linhas = [f"  {i if i.isalpha() else repr(i)}: '{n}',\n" for i, n in feitos]
    js = (
        '/** Os sons aprovados de ouvido. Ficheiro escrito por ferramentas/sons/aprova.py: não o mudes à mão. */\n'
        'export const SONS = {\n' + ''.join(linhas) + '};\n'
    )
    LISTA_JS.write_text(js, encoding='utf-8', newline='\n')
    velho = SW.read_bytes().decode()
    fim = '\r\n' if '\r\n' in velho else '\n'
    meio = ''.join(f"  'sons/{n}',{fim}" for _, n in feitos)
    novo, vezes = re.subn(r'(// início dos sons\r?\n).*?(  // fim dos sons)', lambda m: m[1] + meio + m[2], velho, flags=re.S)
    assert vezes == 1, 'faltam as marcas dos sons no sw.js'
    SW.write_bytes(novo.encode())


def estado(id_):
    f = aprovado(id_)
    c = f or candidato(id_)
    return {'ficheiro': c.name if c else None, 'aprovado': bool(f)}


def aprova(id_, ficheiro):
    """Aprova exatamente o ficheiro que foi ouvido."""
    c = candidato(id_)
    if not c or c.name != ficheiro:
        raise ValueError('O som mudou entretanto. Ouve-o outra vez.')
    dados = c.read_bytes()
    if nome(id_, dados) != c.name:
        raise ValueError('O ficheiro do som está estragado. Carrega em Repetir.')
    PASTA.mkdir(exist_ok=True)
    (PASTA / c.name).write_bytes(dados)
    c.unlink()
    escreve_listas()


def repete(id_):
    gerador.cria(POR_ID[id_])  # se falhar, fica tudo como estava
    if f := aprovado(id_):
        f.unlink()
        escreve_listas()


class Pedido(BaseHTTPRequestHandler):
    def responde(self, codigo, tipo, corpo):
        self.send_response(codigo)
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(corpo)

    def json(self, x, codigo=200):
        self.responde(codigo, 'application/json', json.dumps(x).encode())

    def daqui(self):
        """Só a própria página pode pedir coisas: outro site aberto no navegador não."""
        ok = self.headers.get('Host') == f'127.0.0.1:{PORTA}'
        if not ok:
            self.json({'erro': 'pedido recusado'}, 403)
        return ok

    def do_GET(self):
        if not self.daqui():
            return
        if self.path == '/':
            self.responde(200, 'text/html; charset=utf-8', (AQUI / 'pagina.html').read_bytes())
        elif self.path == '/lista':
            self.json([{**s, **estado(s['id'])} for s in LISTA])
        elif m := re.fullmatch(r'/som/([a-z]+(?:-\d-[ab])?-[0-9a-f]{8}\.mp3)', self.path):
            for pasta in (PASTA, AQUI / 'candidatos'):
                if (pasta / m[1]).is_file():
                    return self.responde(200, 'audio/mpeg', (pasta / m[1]).read_bytes())
            self.json({'erro': 'não existe'}, 404)
        else:
            self.json({'erro': 'não existe'}, 404)

    def do_POST(self):
        # um cabeçalho próprio obriga os outros sites a pedir licença, que aqui nunca é dada
        if not self.daqui():
            return
        if self.headers.get('X-Sons') != '1':
            return self.json({'erro': 'pedido recusado'}, 403)
        try:
            x = json.loads(self.rfile.read(min(int(self.headers.get('Content-Length', 0)), 1000)))
            id_ = x['id']
            if id_ not in POR_ID:
                raise ValueError('som desconhecido')
            if self.path == '/aprova':
                aprova(id_, x['ficheiro'])
            elif self.path == '/repete':
                repete(id_)
            else:
                raise ValueError('não existe')
            self.json(estado(id_))
        except (ValueError, KeyError, TypeError) as e:
            self.json({'erro': str(e)}, 400)

    def log_message(self, *_):
        pass


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) != 2:
        sys.exit('Uso: python aprova.py <caminho da voz .onnx>')
    gerador = Gerador(sys.argv[1])
    escreve_listas()
    print(f'Abre http://127.0.0.1:{PORTA}', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORTA), Pedido).serve_forever()
