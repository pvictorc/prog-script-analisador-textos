// Elementos da página
const btnTema = document.getElementById("btn-tema");
const textoEntrada = document.getElementById("texto-entrada");
const arquivoInput = document.getElementById("arquivo-input");
const iconePdf = document.getElementById("icone-pdf");
const iconeTxt = document.getElementById("icone-txt");
const iconeMd = document.getElementById("icone-md");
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

// Subtextos dos cards de estatística
const subLinhas = document.getElementById("sub-linhas");
const subPalavras = document.getElementById("sub-palavras");
const subUnicas = document.getElementById("sub-unicas");
const subCaracteres = document.getElementById("sub-caracteres");
const blocoTermo = document.getElementById("bloco-termo");
const resultadoTermo = document.getElementById("resultado-termo");
const blocoTagCloud = document.getElementById("bloco-tag-cloud");
const imgTagCloud = document.getElementById("img-tag-cloud");
const tabelaFrequencias = document.getElementById("tabela-frequencias");

const modalNuvem = document.getElementById("modal-nuvem");
const imgNuvemGrande = document.getElementById("img-nuvem-grande");
document.getElementById("btn-zoom-nuvem").addEventListener("click", () => {
  imgNuvemGrande.src = imgTagCloud.src;
  modalNuvem.showModal();
});
modalNuvem.addEventListener("click", () => modalNuvem.close());

// Alternância de tema (modo claro como padrão)
function aplicarTema(tema) {
  if (tema === "dark") {
    document.documentElement.setAttribute("data-tema", "dark");
    btnTema.textContent = "☀️ Modo claro";
  } else {
    document.documentElement.removeAttribute("data-tema");
    btnTema.textContent = "🌙 Modo escuro";
  }
}

aplicarTema(localStorage.getItem("tema") === "dark" ? "dark" : "light");

btnTema.addEventListener("click", () => {
  const estaEscuro = document.documentElement.getAttribute("data-tema") === "dark";
  const novoTema = estaEscuro ? "light" : "dark";
  aplicarTema(novoTema);
  localStorage.setItem("tema", novoTema);
});

let arquivoPdfSelecionado = null;

function mostrarIconeArquivo(nome) {
  iconePdf.classList.remove("visivel");
  iconeTxt.classList.remove("visivel");
  iconeMd.classList.remove("visivel");

  if (!nome) return;
  const lower = nome.toLowerCase();
  if (lower.endsWith(".pdf")) iconePdf.classList.add("visivel");
  else if (lower.endsWith(".txt")) iconeTxt.classList.add("visivel");
  else if (lower.endsWith(".md")) iconeMd.classList.add("visivel");
}

arquivoInput.addEventListener("change", (event) => {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  nomeArquivo.textContent = arquivo.name;
  mostrarIconeArquivo(arquivo.name);

  if (arquivo.name.toLowerCase().endsWith(".pdf")) {
    arquivoPdfSelecionado = arquivo;
    textoEntrada.value = "";
    return;
  }

  arquivoPdfSelecionado = null;
  const leitor = new FileReader();
  leitor.onload = (e) => {
    textoEntrada.value = e.target.result;
  };
  leitor.readAsText(arquivo, "UTF-8");
});

textoEntrada.addEventListener("input", () => {
  if (arquivoPdfSelecionado) {
    arquivoPdfSelecionado = null;
    mostrarIconeArquivo(null);
    arquivoInput.value = "";
    nomeArquivo.textContent = "Nenhum arquivo selecionado";
  }
});

btnAnalisar.addEventListener("click", async () => {
  const texto = textoEntrada.value.trim();

  if (!texto && !arquivoPdfSelecionado) {
    mostrarMensagem("Digite um texto ou carregue um arquivo antes de analisar.");
    secaoResultados.hidden = true;
    return;
  }

  limparMensagem();

  btnAnalisar.disabled = true;
  btnAnalisar.textContent = "Analisando...";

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
  } finally {
    btnAnalisar.disabled = false;
    btnAnalisar.textContent = "Analisar Texto";
  }
});

btnLimpar.addEventListener("click", () => {
  textoEntrada.value = "";
  arquivoInput.value = "";
  arquivoPdfSelecionado = null;
  mostrarIconeArquivo(null);
  termoBusca.value = "";
  ignorarStopwords.checked = true;
  nomeArquivo.textContent = "Nenhum arquivo selecionado";
  secaoResultados.hidden = true;
  limparMensagem();
});

function renderizarResultados(dados) {
  statLinhas.textContent = dados.resumo.total_linhas;
  statPalavras.textContent = dados.resumo.total_palavras;
  statUnicas.textContent = dados.resumo.palavras_unicas;
  statCaracteres.textContent = dados.resumo.total_caracteres;

  subLinhas.textContent = "";
  subPalavras.textContent = "";
  subUnicas.textContent = "";
  subCaracteres.textContent = "";

  if (dados.estatisticas) {
    subLinhas.textContent = `${dados.estatisticas.linhas_nao_vazias} não vazias`;
    subPalavras.textContent = `média de ${dados.estatisticas.media_palavras_por_linha} por linha`;
    subCaracteres.textContent = `média de ${dados.estatisticas.tamanho_medio_palavra} por palavra`;
  }

  if (dados.resumo.total_palavras > 0) {
    const percentualUnicas = (dados.resumo.palavras_unicas / dados.resumo.total_palavras) * 100;
    subUnicas.textContent = `${percentualUnicas.toFixed(1)}% do total`;
  }

  if (dados.termo_buscado) {
    blocoTermo.hidden = false;
    const linhas = dados.termo_buscado.linhas.length
      ? ` (linhas: ${dados.termo_buscado.linhas.join(", ")})`
      : "";
    const selo = document.createElement("strong");
    selo.className = "selo";
    selo.textContent = dados.termo_buscado.ocorrencias;
    resultadoTermo.textContent = "";
    resultadoTermo.append(`O termo "${dados.termo_buscado.termo}" apareceu `, selo, ` vez(es)${linhas}.`);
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
  const lista = dados.palavras_frequentes;

  const maiorPercentual = Math.max(...lista.map((i) => parseFloat(i.percentual) || 0)) || 1;

  lista.forEach((item) => {
    const percentual = parseFloat(item.percentual) || 0;
    const largura = (percentual / maiorPercentual) * 100;

    const tr = document.createElement("tr");

    tr.appendChild(criarCelula(item.palavra));
    tr.appendChild(criarCelula(item.frequencia));

    const tdPercentual = document.createElement("td");
    const wrapper = document.createElement("div");
    wrapper.className = "celula-percentual";

    const numero = document.createElement("span");
    numero.textContent = `${item.percentual}%`;

    const trilho = document.createElement("div");
    trilho.className = "barra-trilho";

    const preenchimento = document.createElement("div");
    preenchimento.className = "barra-preenchimento";
    preenchimento.style.width = `${largura}%`;

    trilho.appendChild(preenchimento);
    wrapper.appendChild(numero);
    wrapper.appendChild(trilho);
    tdPercentual.appendChild(wrapper);
    tr.appendChild(tdPercentual);

    tabelaFrequencias.appendChild(tr);
  });

  secaoResultados.hidden = false;
}

function criarCelula(valor) {
  const td = document.createElement("td");
  td.textContent = valor;
  return td;
}

function mostrarMensagem(texto) {
  mensagemStatus.textContent = texto;
  mensagemStatus.hidden = false;
}

function limparMensagem() {
  mensagemStatus.textContent = "";
  mensagemStatus.hidden = true;
}