from analyzer import analisar_texto, criar_dataframe_linhas, criar_dataframe_palavras


def test_analise_basica():
    texto = "Python é simples.\nPython com Pandas é muito simples!"
    resultado = analisar_texto(texto)

    assert resultado["resumo"]["total_linhas"] == 2
    assert resultado["resumo"]["total_palavras"] == 9
    assert resultado["resumo"]["palavras_unicas"] == 6
    assert resultado["palavras_frequentes"][0]["palavra"] == "python"
    assert resultado["palavras_frequentes"][0]["frequencia"] == 2


def test_ignorar_stopwords():
    texto = "o gato e o cachorro"
    resultado = analisar_texto(texto, ignorar_stopwords=True)

    palavras = [item["palavra"] for item in resultado["palavras_frequentes"]]
    assert "o" not in palavras
    assert "e" not in palavras
    assert "gato" in palavras
    assert "cachorro" in palavras


def test_busca_de_termo():
    texto = "Linha um com Pandas\nLinha dois sem nada\nLinha três com pandas de novo"
    resultado = analisar_texto(texto, termo="pandas")

    assert resultado["termo_buscado"]["ocorrencias"] == 2
    assert resultado["termo_buscado"]["linhas"] == [1, 3]


def test_dataframes_pandas():
    texto = "Olá mundo\n\nTeste"
    df_linhas = criar_dataframe_linhas(texto)
    df_palavras = criar_dataframe_palavras(texto)

    assert len(df_linhas) == 3
    assert bool(df_linhas.loc[1, "vazia"]) is True
    assert list(df_palavras["palavra"]) == ["olá", "mundo", "teste"]


def test_tag_cloud_gerada():
    resultado = analisar_texto("Python Pandas nuvem de palavras Python")
    assert resultado["tag_cloud"] is not None
    assert resultado["tag_cloud"].startswith("data:image/png;base64,")
