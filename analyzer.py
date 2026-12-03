import base64
import io
import re
import pandas as pd
from wordcloud import WordCloud

# Lista simples de palavras comuns em português (stopwords)
STOPWORDS_PT = {
    "a", "as", "o", "os", "e", "de", "do", "da", "dos", "das",
    "em", "no", "na", "nos", "nas", "um", "uma", "uns", "umas",
    "que", "para", "com", "por", "se", "ao", "aos", "ou", "como",
    "mais", "mas", "foi", "ser", "são", "é", "isso", "esse", "essa",
}


def criar_dataframe_linhas(texto: str) -> pd.DataFrame:
    """Converte o texto em um DataFrame Pandas com uma linha por linha do texto."""
    linhas = texto.splitlines()
    df_linhas = pd.DataFrame({
        "numero_linha": range(1, len(linhas) + 1),
        "conteudo": linhas,
    })

    if df_linhas.empty:
        df_linhas["qtd_caracteres"] = pd.Series(dtype=int)
        df_linhas["qtd_palavras"] = pd.Series(dtype=int)
        df_linhas["vazia"] = pd.Series(dtype=bool)
        return df_linhas

    df_linhas["qtd_caracteres"] = df_linhas["conteudo"].str.len()
    df_linhas["qtd_palavras"] = df_linhas["conteudo"].str.findall(r"[a-zA-ZÀ-ÿ0-9]+").str.len()
    df_linhas["vazia"] = df_linhas["conteudo"].str.strip().eq("")
    return df_linhas


def criar_dataframe_palavras(texto: str, ignorar_stopwords: bool = False) -> pd.DataFrame:
    """Extrai as palavras do texto e retorna um DataFrame Pandas."""
    tokens = re.findall(r"[a-zA-ZÀ-ÿ0-9]+", texto.lower())
    df_palavras = pd.DataFrame({"palavra": tokens})

    if df_palavras.empty:
        df_palavras["tamanho"] = pd.Series(dtype=int)
        return df_palavras

    if ignorar_stopwords:
        df_palavras = df_palavras[~df_palavras["palavra"].isin(STOPWORDS_PT)].copy()

    df_palavras["tamanho"] = df_palavras["palavra"].str.len()
    return df_palavras


def gerar_tag_cloud_base64(df_palavras: pd.DataFrame) -> str | None:
    """Gera uma nuvem de palavras (PNG em base64) a partir das frequências do DataFrame Pandas."""
    if df_palavras.empty:
        return None

    frequencias = df_palavras["palavra"].value_counts().to_dict()
    nuvem = WordCloud(
        width=800,
        height=400,
        background_color="white",
    ).generate_from_frequencies(frequencias)

    buffer = io.BytesIO()
    nuvem.to_image().save(buffer, format="PNG")
    imagem_base64 = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{imagem_base64}"


def analisar_texto(
    texto: str,
    termo: str = "",
    ignorar_stopwords: bool = False,
    top_n: int = 15,
) -> dict:
    """Analisa o texto usando Pandas e retorna um dicionário pronto para JSON."""
    df_linhas = criar_dataframe_linhas(texto)
    df_palavras = criar_dataframe_palavras(texto, ignorar_stopwords=ignorar_stopwords)

    total_palavras = int(len(df_palavras))
    palavras_unicas = int(df_palavras["palavra"].nunique()) if total_palavras else 0

    # Palavras mais frequentes usando value_counts() do Pandas
    frequentes = []
    if total_palavras > 0:
        contagem = df_palavras["palavra"].value_counts().head(top_n)
        for palavra, freq in contagem.items():
            frequentes.append({
                "palavra": palavra,
                "frequencia": int(freq),
                "percentual": round((int(freq) / total_palavras) * 100, 1),
                "tamanho": len(palavra),
            })

    # Estatísticas descritivas com Pandas
    estatisticas = {
        "linhas_nao_vazias": int((~df_linhas["vazia"]).sum()) if not df_linhas.empty else 0,
        "media_palavras_por_linha": round(float(df_linhas["qtd_palavras"].mean()), 2) if not df_linhas.empty else 0.0,
        "tamanho_medio_palavra": round(float(df_palavras["tamanho"].mean()), 2) if total_palavras else 0.0,
    }

    # Busca de termo específico no DataFrame de linhas
    termo_buscado = None
    termo_limpo = termo.strip()
    if termo_limpo:
        padrao = re.escape(termo_limpo)
        ocorrencias_por_linha = df_linhas["conteudo"].str.count(padrao, flags=re.IGNORECASE)
        linhas_encontradas = df_linhas.loc[ocorrencias_por_linha > 0, "numero_linha"].tolist()
        termo_buscado = {
            "termo": termo_limpo,
            "ocorrencias": int(ocorrencias_por_linha.sum()),
            "linhas": linhas_encontradas,
        }

    return {
        "resumo": {
            "total_linhas": int(len(df_linhas)),
            "total_palavras": total_palavras,
            "palavras_unicas": palavras_unicas,
            "total_caracteres": len(texto),
        },
        "estatisticas": estatisticas,
        "palavras_frequentes": frequentes,
        "termo_buscado": termo_buscado,
        "tag_cloud": gerar_tag_cloud_base64(df_palavras),
    }
