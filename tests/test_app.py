import io
from app import app


def test_pagina_inicial():
    client = app.test_client()
    resp = client.get("/")
    assert resp.status_code == 200


def test_analisar_texto_valido():
    client = app.test_client()
    resp = client.post(
        "/api/analisar",
        json={"texto": "Python com Pandas\nPython é ótimo", "termo": "python"},
    )
    assert resp.status_code == 200
    dados = resp.get_json()
    assert dados["resumo"]["total_linhas"] == 2
    assert dados["termo_buscado"]["ocorrencias"] == 2


def test_analisar_texto_vazio_retorna_400():
    client = app.test_client()
    resp = client.post("/api/analisar", json={"texto": "   "})
    assert resp.status_code == 400
    assert "erro" in resp.get_json()


def test_analisar_sem_json_retorna_400():
    client = app.test_client()
    resp = client.post("/api/analisar")
    assert resp.status_code == 400
    assert "erro" in resp.get_json()


def test_upload_arquivo_txt_valido():
    client = app.test_client()
    arquivo = (io.BytesIO(b"Pandas facilita analise de texto\nPandas e python"), "exemplo.txt")
    resp = client.post(
        "/api/analisar",
        data={"arquivo": arquivo, "termo": "pandas"},
        content_type="multipart/form-data",
    )
    assert resp.status_code == 200
    dados = resp.get_json()
    assert dados["resumo"]["total_linhas"] == 2
    assert dados["termo_buscado"]["ocorrencias"] == 2


def test_upload_extensao_invalida_retorna_400():
    client = app.test_client()
    arquivo = (io.BytesIO(b"conteudo qualquer"), "virus.exe")
    resp = client.post(
        "/api/analisar",
        data={"arquivo": arquivo},
        content_type="multipart/form-data",
    )
    assert resp.status_code == 400
    assert "erro" in resp.get_json()
