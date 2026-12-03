Prompt: Me ajude a construir um Analisador de Textos em Python com frontend e backend, focado em simplicidade e legibilidade (sem overengineering), para que qualquer pessoa consiga entender e evoluir o código facilmente.

Regras de desenvolvimento:

Trabalhar em etapas incrementais, parando ao final de cada etapa (e em revisões curtas) para eu testar, validar e fazer git commit.
Não usar frameworks pesados no frontend (apenas HTML, CSS e JavaScript puro) e usar Flask no backend.

Etapas desejadas:

1. Frontend mínimo (frontend/): página simples com um <textarea> grande para digitar/colar texto, botão para carregar arquivos .txt ou .md, campo opcional para buscar um termo, checkbox para ignorar palavras comuns (stopwords) e área de resultados abaixo. O JS deve apenas enviar os dados para o backend e exibir o retorno (sem duplicar lógica de análise no navegador).
2. Motor de análise com Pandas (analyzer.py): converter o texto em DataFrames do Pandas (df_linhas e df_palavras) para calcular quantidade de linhas, linhas não vazias, total de palavras, palavras únicas, caracteres, médias, ranking das palavras mais frequentes (com filtro opcional de stopwords em português) e busca de termo com números das linhas.
3. Backend Flask (app.py): servir o frontend em GET / (por padrão em localhost:5000) e expor POST /api/analisar aceitando tanto JSON quanto upload de arquivo .txt/.md, com validação de entrada retornando 400 para dados inválidos.
