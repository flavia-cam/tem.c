let mesAtual, anoAtual;

function formatarData(data) {
  return data.toISOString().split('T')[0];
}

function carregarSeletores() {
  const selectMes = document.getElementById("mes");
  const selectAno = document.getElementById("ano");
  const hoje = new Date();

  for (let i = 0; i < 12; i++) {
    const nomeMes = new Date(0, i).toLocaleString("pt-BR", { month: "long" });
    selectMes.innerHTML += `<option value="${i}">${nomeMes}</option>`;
  }

  for (let a = hoje.getFullYear() - 5; a <= hoje.getFullYear() + 5; a++) {
    selectAno.innerHTML += `<option value="${a}">${a}</option>`;
  }

  selectMes.value = hoje.getMonth();
  selectAno.value = hoje.getFullYear();

  mesAtual = hoje.getMonth();
  anoAtual = hoje.getFullYear();

  renderizarCalendario();
}

function atualizarCalendario() {
  mesAtual = parseInt(document.getElementById("mes").value);
  anoAtual = parseInt(document.getElementById("ano").value);
  renderizarCalendario();
}

function renderizarCalendario() {
  const calendar = document.getElementById("calendar");
  const primeiroDia = new Date(anoAtual, mesAtual, 1);
  const ultimoDia = new Date(anoAtual, mesAtual + 1, 0);

  let html = "<table><tr>";
  const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  diasSemana.forEach(d => html += `<th>${d}</th>`);
  html += "</tr><tr>";

  for (let i = 0; i < primeiroDia.getDay(); i++) {
    html += "<td></td>";
  }

  for (let d = 1; d <= ultimoDia.getDate(); d++) {
    const data = new Date(anoAtual, mesAtual, d);
    const dataStr = formatarData(data);
    html += `<td onclick="selecionarDia('${dataStr}')">${d}</td>`;

    if (data.getDay() === 6) html += "</tr><tr>";
  }

  html += "</tr></table>";
  calendar.innerHTML = html;
}

function selecionarDia(data) {
  document.getElementById("selected-date").innerText = data;
  document.getElementById("gasto-form").classList.remove("hidden");

  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  const g = gastos[data];

  document.getElementById("tipo").value = g?.tipo || "pix";
  document.getElementById("valor").value = g?.valor || "";
  document.getElementById("descricao").value = g?.descricao || "";

  const previewDiv = document.getElementById("foto-preview");
  previewDiv.innerHTML = "";
  if (g?.imagem) {
    const img = document.createElement("img");
    img.src = g.imagem;
    img.className = "preview";
    previewDiv.appendChild(img);
  }
}

function salvarGasto() {
  const data = document.getElementById("selected-date").innerText;
  const tipo = document.getElementById("tipo").value;
  const valor = parseFloat(document.getElementById("valor").value);
  const descricao = document.getElementById("descricao").value;
  const fotoInput = document.getElementById("foto");

  const reader = new FileReader();
  reader.onloadend = function () {
    const imagem = reader.result;
    salvarNoStorage(data, { tipo, valor, descricao, imagem });
  };

  if (fotoInput.files[0]) {
    reader.readAsDataURL(fotoInput.files[0]);
  } else {
    salvarNoStorage(data, { tipo, valor, descricao, imagem: null });
  }
}

function salvarNoStorage(data, gasto) {
  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  gastos[data] = gasto;
  localStorage.setItem("gastos", JSON.stringify(gastos));
  alert("Gasto salvo!");
}

function excluirGasto() {
  const data = document.getElementById("selected-date").innerText;
  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  delete gastos[data];
  localStorage.setItem("gastos", JSON.stringify(gastos));
  alert("Gasto excluído!");
  document.getElementById("gasto-form").classList.add("hidden");
}

// Gráfico (grafico.html)
if (location.pathname.includes("grafico.html")) {
  const ctx = document.getElementById("graficoGastos").getContext("2d");
  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  const meses = Array(12).fill(0);
  let totalAno = 0;

  for (let data in gastos) {
    const mes = new Date(data).getMonth();
    meses[mes] += parseFloat(gastos[data].valor || 0);
    totalAno += parseFloat(gastos[data].valor || 0);
  }

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
      datasets: [{
        label: "Gastos por mês",
        data: meses,
        backgroundColor: "#5a3825"
      }]
    },
    options: {
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });

  document.getElementById("totalAno").innerText = `Total do ano: R$ ${totalAno.toFixed(2)}`;
}

// Iniciar no index
if (location.pathname.includes("index.html") || location.pathname === "/" || location.pathname === "") {
  carregarSeletores();
}
