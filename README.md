# Analisador de Textos

Aplicação simples em Python (Flask + Pandas) para analisar textos colados ou carregados via arquivo `.txt` e `.md`.

# Analisador de Textos
Integrantes da equipe

PAULO VICTOR REBOUCAS DE CARVALHO

THAYNÁ NASCIMENTO ALBANO DA SILVA

ANA STELLA FERREIRA DE AGUIAR

FERNANDO DE OLIVEIRA BARROS

## Como instalar as dependências

### Linux / Mac

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Windows (PowerShell / CMD)

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Como rodar

**Linux / Mac:**
```bash
.venv/bin/python app.py
```

**Windows:**
```powershell
.venv\Scripts\python.exe app.py
```

Depois, abra no navegador: `http://localhost:5000`

## Como rodar os testes

**Linux / Mac:**
```bash
.venv/bin/python -m pytest -v
```

**Windows:**
```powershell
.venv\Scripts\python.exe -m pytest -v
```

# Front-end
Front mínimo com campo de texto para ser entrado o texto. Permite selecionar um arquivo de texto em `.txt` ou `.md`.

# Back-end
Serviço em Flask com o endpoint `/api/analisar` que é chamado pelo frontend.
Utiliza a biblioteca Pandas para facilitar as operações com os dados.
Sobe por padrão em `localhost:5000`.

## Tag cloud
Incluímos a funcionalidade de Tag Cloud com a biblioteca "wordcloud" pois tem a ver com o SMD, para ficar mais interessante :D
