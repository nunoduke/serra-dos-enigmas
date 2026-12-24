# Sons do inglês

Cria os sons das palavras e das frases com uma voz gerada. Corre só no computador do pai: não faz parte do site nem do `npm test`.

## Preparar

Python 3.11+ e Node 22+. Numa pasta fora do projeto:

```
python -m venv venv
venv/Scripts/python -m pip install -r <projeto>/ferramentas/sons/requirements.txt
```

É preciso também a voz «cori» do Piper, em qualidade alta: `en_GB-cori-high.onnx` e o `.json` ao lado, de https://huggingface.co/rhasspy/piper-voices.

## Usar

1. `python ferramentas/sons/gera.py <voz.onnx>` cria um candidato para cada som em falta, em `candidatos/`, que não entra no git.
2. `python ferramentas/sons/aprova.py <voz.onnx>` abre a página http://127.0.0.1:8012. «Está bem» copia o som para `site/sons/` e atualiza `site/js/ingles/sons.js` e `site/sw.js`. «Repetir» cria outro.
3. `npm test` confirma que não falta nenhum e que nenhum mudou depois de aprovado.

Testes do controlo automático: `python -m unittest` nesta pasta.

## Créditos

Voz «cori» do [Piper](https://github.com/OHF-Voice/piper1-gpl), treinada com gravações do LibriVox em domínio público.
