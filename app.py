from flask import Flask, jsonify, request, send_from_directory
from analyzer import analisar_texto

app = Flask(__name__, static_folder="frontend", static_url_path="")


@app.route("/")
def index():
    return send_from_directory("frontend", "index.html")


@app.route("/api/analisar", methods=["POST"])
def api_analisar():
    dados = request.get_json()
    texto = dados.get("texto", "")
    termo = dados.get("termo", "")
    ignorar_stopwords = dados.get("ignorar_stopwords", False)

    resultado = analisar_texto(
        texto=texto,
        termo=termo,
        ignorar_stopwords=ignorar_stopwords,
    )
    return jsonify(resultado)


if __name__ == "__main__":
    app.run(debug=True)
