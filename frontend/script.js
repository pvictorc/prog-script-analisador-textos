// Elementos da página
const textoEntrada = document.getElementById("texto-entrada");
const arquivoInput = document.getElementById("arquivo-input");
const iconePdf = document.getElementById("icone-pdf");
const nomeArquivo = document.getElementById("nome-arquivo");
const termoBusca = document.getElementById("termo-busca");
const ignorarStopwords = document.getElementById("ignorar-stopwords");
const btnAnalisar = document.getElementById("btn-analisar");
const btnLimpar = document.getElementById("btn-limpar");
const mensagemStatus = document.getElementById("mensagem-status");

// Elementos da área de resultados
const secaoResultados = document.getElementById("resultados");
const statLinhas = document.getElementById("stat-linhas");
const statPalavras = document.getElementById("stat-palavras");
const statUnicas = document.getElementById("stat-unicas");
const statCaracteres = document.getElementById("stat-caracteres");
const estatisticasExtras = document.getElementById("estatisticas-extras");
const blocoTermo = document.getElementById("bloco-termo");
const resultadoTermo = document.getElementById("resultado-termo");
const blocoTagCloud = document.getElementById("bloco-tag-cloud");
const imgTagCloud = document.getElementById("img-tag-cloud");
const tabelaFrequencias = document.getElementById("tabela-frequencias");

let arquivoPdfSelecionado = null;

// Carrega o conteúdo do arquivo .txt / .md no campo de texto, ou guarda o .pdf para envio
arquivoInput.addEventListener("change", (event) => {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  nomeArquivo.textContent = arquivo.name;

  if (arquivo.name.toLowerCase().endsWith(".pdf")) {
    arquivoPdfSelecionado = arquivo;
    iconePdf.classList.add("visivel");
    textoEntrada.value = "";
    return;
  }

  arquivoPdfSelecionado = null;
  iconePdf.classList.remove("visivel");
  const leitor = new FileReader();
  leitor.onload = (e) => {
    textoEntrada.value = e.target.result;
  };
  leitor.readAsText(arquivo, "UTF-8");
});

// Se o usuário digitar no campo de texto, limpa o PDF selecionado
textoEntrada.addEventListener("input", () => {
  if (arquivoPdfSelecionado) {
    arquivoPdfSelecionado = null;
    iconePdf.classList.remove("visivel");
    arquivoInput.value = "";
    nomeArquivo.textContent = "Nenhum arquivo selecionado";
  }
});

// Envia o texto (ou PDF) para o backend e exibe o resultado
btnAnalisar.addEventListener("click", async () => {
  const texto = textoEntrada.value.trim();

  if (!texto && !arquivoPdfSelecionado) {
    mostrarMensagem("Digite um texto ou carregue um arquivo antes de analisar.");
    secaoResultados.hidden = true;
    return;
  }

  limparMensagem();

  try {
    let resposta;

    if (arquivoPdfSelecionado) {
      const formData = new FormData();
      formData.append("arquivo", arquivoPdfSelecionado);
      formData.append("termo", termoBusca.value.trim());
      formData.append("ignorar_stopwords", ignorarStopwords.checked ? "true" : "false");

      resposta = await fetch("/api/analisar", {
        method: "POST",
        body: formData,
      });
    } else {
      resposta = await fetch("/api/analisar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto: textoEntrada.value,
          termo: termoBusca.value.trim(),
          ignorar_stopwords: ignorarStopwords.checked,
        }),
      });
    }

    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(dados.erro || "Erro ao analisar o texto no servidor.");
      secaoResultados.hidden = true;
      return;
    }

    renderizarResultados(dados);
  } catch (erro) {
    mostrarMensagem("Não foi possível conectar ao backend (/api/analisar).");
    secaoResultados.hidden = true;
  }
});

// Limpa os campos da tela
btnLimpar.addEventListener("click", () => {
  textoEntrada.value = "";
  arquivoInput.value = "";
  arquivoPdfSelecionado = null;
  iconePdf.classList.remove("visivel");
  termoBusca.value = "";
  ignorarStopwords.checked = true;
  nomeArquivo.textContent = "Nenhum arquivo selecionado";
  secaoResultados.hidden = true;
  limparMensagem();
});

// Preenche a tela com o JSON retornado pelo backend
function renderizarResultados(dados) {
  statLinhas.textContent = dados.resumo.total_linhas;
  statPalavras.textContent = dados.resumo.total_palavras;
  statUnicas.textContent = dados.resumo.palavras_unicas;
  statCaracteres.textContent = dados.resumo.total_caracteres;

  if (dados.estatisticas) {
    estatisticasExtras.textContent =
      `Linhas não vazias: ${dados.estatisticas.linhas_nao_vazias} | ` +
      `Média palavras/linha: ${dados.estatisticas.media_palavras_por_linha} | ` +
      `Tamanho médio das palavras: ${dados.estatisticas.tamanho_medio_palavra}`;
  }

  if (dados.termo_buscado) {
    blocoTermo.hidden = false;
    const linhas = dados.termo_buscado.linhas.length
      ? ` (linhas: ${dados.termo_buscado.linhas.join(", ")})`
      : "";
    resultadoTermo.textContent =
      `O termo "${dados.termo_buscado.termo}" apareceu ${dados.termo_buscado.ocorrencias} vez(es)${linhas}.`;
  } else {
    blocoTermo.hidden = true;
  }

  if (dados.tag_cloud) {
    imgTagCloud.src = dados.tag_cloud;
    blocoTagCloud.hidden = false;
  } else {
    blocoTagCloud.hidden = true;
  }

  tabelaFrequencias.innerHTML = "";
  dados.palavras_frequentes.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.palavra}</td>
      <td>${item.frequencia}</td>
      <td>${item.percentual}%</td>
      <td>${item.tamanho}</td>
    `;
    tabelaFrequencias.appendChild(tr);
  });

  secaoResultados.hidden = false;
}

function mostrarMensagem(texto) {
  mensagemStatus.textContent = texto;
  mensagemStatus.hidden = false;
}

function limparMensagem() {
  mensagemStatus.textContent = "";
  mensagemStatus.hidden = true;
}
