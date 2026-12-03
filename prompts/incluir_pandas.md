Prompt: Preciso de um módulo Python simples, legível e sem overengineering (analyzer.py) que receba um texto puro (string vinda de um <textarea> ou de um arquivo .txt/.md) e converta esses dados em estruturas do Pandas (DataFrame) para aproveitar as funções prontas da biblioteca.

Como estruturar os dados no Pandas:

df_linhas: um DataFrame onde cada linha representa uma linha do texto original, com colunas:
numero_linha (1, 2, 3...)
conteudo (texto da linha)
qtd_caracteres (usando .str.len())
qtd_palavras (usando .str.findall(...).str.len())
vazia (booleano indicando se a linha está em branco)
df_palavras: um DataFrame com todas as palavras extraídas do texto (em minúsculas, sem pontuação, preservando acentos do português), com colunas:
palavra
tamanho (usando .str.len())

O que calcular usando métodos nativos do Pandas:

Resumo geral: total de linhas (len(df_linhas)), total de palavras (len(df_palavras)), palavras únicas (.nunique()) e total de caracteres.
Palavras mais frequentes: usar .value_counts().head(N) para montar o ranking com palavra, frequência, percentual e tamanho — com opção de filtrar stopwords em português usando .isin().
Estatísticas: linhas não vazias (.sum()), média de palavras por linha e tamanho médio das palavras (.mean()).
Busca de termo: usar .str.count() no df_linhas para contar quantas vezes um termo aparece e listar os números das linhas onde foi encontrado.

Retorne tudo em um dicionário Python pronto para virar JSON, com código limpo, funções curtas e testes unitários simples com pytest.