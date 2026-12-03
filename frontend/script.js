// Elementos da página
const textoEntrada = document.getElementById("texto-entrada");
const arquivoInput = document.getElementById("arquivo-input");
const nomeArquivo = document.getElementById("nome-arquivo");
const termoBusca = document.getElementById("termo-busca");
const ignorarStopwords = document.getElementById("ignorar-stopwords");
const btnAnalisar = document.getElementById("btn-analisar");
const btnLimpar = document.getElementById("btn-limpar");
const mensagemStatus = document.getElementById("mensagem-status");

// Elementos da área de resultados
const secaoResultados = document.getElementById("resultados");
const avisoMock = document.getElementById("aviso-mock");
const statLinhas = document.getElementById("stat-linhas");
const statPalavras = document.getElementById("stat-palavras");
const statUnicas = document.getElementById("stat-unicas");
const statCaracteres = document.getElementById("stat-caracteres");
const blocoTermo = document.getElementById("bloco-termo");
const resultadoTermo = document.getElementById("resultado-termo");
const tabelaFrequencias = document.getElementById("tabela-frequencias");

// Carrega o conteúdo do arquivo .txt ou .md direto no campo de texto
arquivoInput.addEventListener("change", (event) => {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  const nome = arquivo.name.toLowerCase();
  if (!nome.endsWith(".txt") && !nome.endsWith(".md")) {
    mostrarMensagem("Por favor, selecione apenas arquivos .txt ou .md.");
    arquivoInput.value = "";
    nomeArquivo.textContent = "Nenhum arquivo selecionado";
    return;
  }

  limparMensagem();
  nomeArquivo.textContent = arquivo.name;

  const leitor = new FileReader();
  leitor.onload = (e) => {
    textoEntrada.value = e.target.result;
  };
  leitor.readAsText(arquivo, "UTF-8");
});

// Clique no botão Analisar Texto
btnAnalisar.addEventListener("click", async () => {
  const texto = textoEntrada.value.trim();

  if (!texto) {
    mostrarMensagem("Digite um texto ou carregue um arquivo antes de analisar.");
    secaoResultados.hidden = true;
    return;
  }

  limparMensagem();

  const payload = {
    texto: textoEntrada.value,
    termo: termoBusca.value.trim(),
    ignorar_stopwords: ignorarStopwords.checked,
  };

  try {
    // Tenta enviar para o backend Python (Flask + Pandas)
    const resposta = await fetch("/api/analisar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!resposta.ok) {
      throw new Error("Backend indisponível");
    }

    const dados = await resposta.json();
    avisoMock.hidden = true;
    renderizarResultados(dados);
  } catch (erro) {
    // Enquanto o backend não estiver conectado, mostra dados de exemplo
    // usando o mesmo formato JSON que o backend Pandas vai retornar
    const dadosExemplo = gerarExemploLocal(payload.texto, payload.termo);
    avisoMock.hidden = false;
    renderizarResultados(dadosExemplo);
  }
});

// Botão Limpar
btnLimpar.addEventListener("click", () => {
  textoEntrada.value = "";
  arquivoInput.value = "";
  termoBusca.value = "";
  ignorarStopwords.checked = false;
  nomeArquivo.textContent = "Nenhum arquivo selecionado";
  secaoResultados.hidden = true;
  limparMensagem();
});

// Preenche a tela com os dados retornados pelo backend (ou exemplo local)
function renderizarResultados(dados) {
  statLinhas.textContent = dados.resumo.total_linhas;
  statPalavras.textContent = dados.resumo.total_palavras;
  statUnicas.textContent = dados.resumo.palavras_unicas;
  statCaracteres.textContent = dados.resumo.total_caracteres;

  // Busca de termo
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

  // Tabela de palavras mais frequentes
  tabelaFrequencias.innerHTML = "";
  dados.palavras_frequentes.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escaparHtml(item.palavra)}</td>
      <td>${item.frequencia}</td>
      <td>${item.percentual}%</td>
      <td>${item.tamanho}</td>
    `;
    tabelaFrequencias.appendChild(tr);
  });

  secaoResultados.hidden = false;
}

// Função temporária para testar o frontend sem o backend rodando
function gerarExemploLocal(texto, termo) {
  const linhas = texto.split(/\r?\n/);
  const palavras = texto
    .toLowerCase()
    .match(/[a-zà-ú0-9]+/gi) || [];

  const contagem = {};
  palavras.forEach((p) => {
    contagem[p] = (contagem[p] || 0) + 1;
  });

  const totalPalavras = palavras.length;
  const frequentes = Object.entries(contagem)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([palavra, frequencia]) => ({
      palavra,
      frequencia,
      percentual: totalPalavras ? ((frequencia / totalPalavras) * 100).toFixed(1) : "0.0",
      tamanho: palavra.length,
    }));

  let termoBuscado = null;
  if (termo) {
    const termoLower = termo.toLowerCase();
    const linhasEncontradas = [];
    let ocorrencias = 0;

    linhas.forEach((linha, idx) => {
      const matches = linha.toLowerCase().split(termoLower).length - 1;
      if (matches > 0) {
        ocorrencias += matches;
        linhasEncontradas.push(idx + 1);
      }
    });

    termoBuscado = { termo, ocorrencias, linhas: linhasEncontradas };
  }

  return {
    resumo: {
      total_linhas: linhas.length,
      total_palavras: totalPalavras,
      palavras_unicas: Object.keys(contagem).length,
      total_caracteres: texto.length,
    },
    palavras_frequentes: frequentes,
    termo_buscado: termoBuscado,
  };
}

function mostrarMensagem(texto) {
  mensagemStatus.textContent = texto;
  mensagemStatus.hidden = false;
}

function limparMensagem() {
  mensagemStatus.textContent = "";
  mensagemStatus.hidden = true;
}

function escaparHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}
