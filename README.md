# Analisador de Textos

Aplicação simples em Python (Flask + Pandas) para analisar textos colados ou carregados via arquivo `.txt` e `.md`.

## Como instalar as dependências

Crie o ambiente virtual e instale os pacotes de `requirements.txt`:

Ou usando `venv` + `pip` padrão do Python:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Como rodar

```bash
.venv/bin/python app.py
```

Depois, abra no navegador: `http://localhost:5000`

## Como rodar os testes

```bash
.venv/bin/python -m pytest -v
```

# Frontend
Front mínimo com campo de texto para ser entrado o texto. Permite selecionar um arquivo de texto em `.txt` ou `.md`.

# Backend
Serviço em Flask com o endpoint `/api/analisar` que é chamado pelo frontend.
Utiliza a biblioteca Pandas para facilitar as operações com os dados.
Sobe por padrão em `localhost:5000`.

## Tag cloud
Incluímos a funcionalidade de Tag Cloud com a biblioteca "wordcloud" pois tem a ver com o SMD, para ficar mais interessante :D