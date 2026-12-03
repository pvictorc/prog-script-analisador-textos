from flask import Flask, jsonify, request, send_from_directory
from analyzer import analisar_texto

app = Flask(__name__, static_folder="frontend", static_url_path="")

EXTENSOES_PERMITIDAS = (".txt", ".md")


@app.route("/")
def index():
    return send_from_directory("frontend", "index.html")


@app.route("/api/analisar", methods=["POST"])
def api_analisar():
    # Aceita upload de arquivo (.txt / .md) via multipart/form-data
    if "arquivo" in request.files:
        arquivo = request.files["arquivo"]
        nome = (arquivo.filename or "").lower()

        if not nome.endswith(EXTENSOES_PERMITIDAS):
            return jsonify({"erro": "Apenas arquivos .txt e .md são permitidos."}), 400

        conteudo_bytes = arquivo.read()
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
