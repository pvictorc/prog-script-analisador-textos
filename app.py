import io
from flask import Flask, jsonify, request, send_from_directory
from pypdf import PdfReader
from analyzer import analisar_texto

app = Flask(__name__, static_folder="frontend", static_url_path="")

EXTENSOES_PERMITIDAS = (".txt", ".md", ".pdf")


def extrair_texto_pdf(conteudo_bytes: bytes) -> str:
    """Extrai o texto de todas as páginas de um PDF (sem OCR)."""
    leitor = PdfReader(io.BytesIO(conteudo_bytes))
    paginas = [pagina.extract_text() or "" for pagina in leitor.pages]
    return "\n".join(paginas)


@app.route("/")
def index():
    return send_from_directory("frontend", "index.html")


@app.route("/api/analisar", methods=["POST"])
def api_analisar():
    # Aceita upload de arquivo (.txt, .md ou .pdf) via multipart/form-data
    if "arquivo" in request.files:
        arquivo = request.files["arquivo"]
        nome = (arquivo.filename or "").lower()

        if not nome.endswith(EXTENSOES_PERMITIDAS):
            return jsonify({"erro": "Apenas arquivos .txt, .md e .pdf são permitidos."}), 400

        conteudo_bytes = arquivo.read()
        if nome.endswith(".pdf"):
            texto = extrair_texto_pdf(conteudo_bytes)
        else:
            try:
                texto = conteudo_bytes.decode("utf-8")
            except UnicodeDecodeError:
                texto = conteudo_bytes.decode("latin-1")

        termo = request.form.get("termo", "")
        ignorar_stopwords = request.form.get("ignorar_stopwords", "").lower() == "true"
    else:
        # Aceita texto enviado via JSON
        dados = request.get_json(silent=True) or {}
        texto = dados.get("texto", "")
        termo = dados.get("termo", "")
        ignorar_stopwords = bool(dados.get("ignorar_stopwords", False))

    if not isinstance(texto, str) or not texto.strip():
        return jsonify({"erro": "Informe um texto válido para análise."}), 400

    resultado = analisar_texto(
        texto=texto,
        termo=termo if isinstance(termo, str) else "",
        ignorar_stopwords=ignorar_stopwords,
    )
    return jsonify(resultado), 200


if __name__ == "__main__":
    app.run(debug=True)
