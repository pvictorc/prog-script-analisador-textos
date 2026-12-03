from flask import Flask, jsonify, request, send_from_directory
from analyzer import analisar_texto

app = Flask(__name__, static_folder="frontend", static_url_path="")


@app.route("/")
def index():
    return send_from_directory("frontend", "index.html")


@app.route("/api/analisar", methods=["POST"])
def api_analisar():
    dados = request.get_json(silent=True) or {}
    texto = dados.get("texto", "")

    if not isinstance(texto, str) or not texto.strip():
        return jsonify({"erro": "Informe um texto válido para análise."}), 400

    termo = dados.get("termo", "")
    ignorar_stopwords = bool(dados.get("ignorar_stopwords", False))

    resultado = analisar_texto(
        texto=texto,
        termo=termo if isinstance(termo, str) else "",
        ignorar_stopwords=ignorar_stopwords,
    )
    return jsonify(resultado), 200


if __name__ == "__main__":
    app.run(debug=True)
