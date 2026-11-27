const USUARIO = "supervisor";
const SENHA = "cbtuseg123";
const CHAVE = "cbtu-escala";
const SESSAO = "cbtu-escala-acesso";

const HORARIOS = [
  { id: "H1", texto: "04:30 às 13:30", dias: "seg a sáb" },
  { id: "H2", texto: "11h às 20h", dias: "seg a sex" },
  { id: "H3", texto: "09h às 18h", dias: "seg a sáb" },
  { id: "H4", texto: "08h às 17h", dias: "seg a sáb" },
  { id: "H5", texto: "07h às 16h", dias: "seg a sáb" },
];

const LOCAIS = [
  ["CB", "CABEDELO"],
  ["VN", "VÁRZEA NOVA"],
  ["JP", "JOÃO PESSOA"],
  ["BX", "BAYUEX"],
  ["SR", "SANTA RITA"],
  ["RR", "RENASCER"],
  ["RE", "JACARÉ"],
  ["MD", "MANDACARÚ"],
  ["JC", "JARDIM CAMBOINHA"],
  ["TE", "EBN EXTRA"],
];

const LEGENDAS = [
  ["D", "DESCANSO"],
  ["LM", "LICENÇA MÉDICA"],
  ["DC", "PORTADOR DE DOENÇA CRÔNICA"],
  ["FE", "FÉRIAS"],
  ["FR", "FERIADO"],
  ["AF", "AFASTAMENTO ELEITORAL"],
  ["LA", "LICENÇA ACOMPANHANTE"],
  ["LP", "LICENÇA PATERNIDADE"],
  ["SUP", "SUPERVISÃO"],
  ["FO", "FOLGA RELATIVA À ESCALA ESPANHOLA"],
];

const EQUIPE_INICIAL = [
  { nome: "ADRIANO", local: "JP", horario: "H2", sabado: "A" },
  { nome: "ANDRE", local: "", horario: "", sabado: "B" },
  { nome: "ELTON", local: "SUP", horario: "", sabado: "todos" },
  { nome: "ERANDIR", local: "JP", horario: "H1", sabado: "B" },
  { nome: "EWERTON", local: "JP", horario: "H1", sabado: "A" },
  { nome: "FERNANDO", local: "JP", horario: "H1", sabado: "B" },
  { nome: "HOLANDA", local: "JP", horario: "H5", sabado: "B" },
  { nome: "JOSINALDO", local: "CB", horario: "H2", sabado: "A" },
  { nome: "KATY", local: "SUP", horario: "", sabado: "B" },
  { nome: "MATIAS", local: "", horario: "", sabado: "A" },
  { nome: "MOISES", local: "JP", horario: "H1", sabado: "B" },
  { nome: "NORBERTO", local: "JP", horario: "H1", sabado: "B" },
  { nome: "TOBIAS", local: "JP", horario: "H4", sabado: "A" },
  { nome: "WASHINTON", local: "", horario: "", sabado: "nenhum" },
];

const NOTAS_PADRAO = "Deve ser respeitado o intervalo intrajornada de 1h para repouso ou alimentação em todos os dias de trabalho, inclusive aos sábados.\n\nEm anexo segue a escala para o serviço nos trens extras.";

const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const $ = (id) => document.getElementById(id);

let estado = carregar();
ordenarPessoas();

function carregar() {
  const hoje = new Date();
  const base = {
    ano: hoje.getFullYear(),
    mes: hoje.getMonth() + 1,
    pessoas: structuredClone(EQUIPE_INICIAL),
    celulas: {},
    gerada: false,
    alterada: false,
    pincel: "FE",
    busca: "",
    notas: NOTAS_PADRAO,
  };
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (!salvo || !Array.isArray(salvo.pessoas)) return base;
    return {
      ...base,
      ano: Number(salvo.ano) || base.ano,
      mes: Number(salvo.mes) || base.mes,
      pessoas: mesclarEquipe(salvo.pessoas),
      celulas: salvo.celulas && typeof salvo.celulas === "object" ? salvo.celulas : {},
      gerada: Boolean(salvo.gerada),
      alterada: Boolean(salvo.alterada),
      notas: typeof salvo.notas === "string" ? salvo.notas : NOTAS_PADRAO,
    };
  } catch {
    return base;
  }
}

function chaveNome(nome) {
  return String(nome || "").normalize("NFD").replace(/\p{M}/gu, "").trim().toUpperCase();
}

function mesclarEquipe(salvas) {
  const lista = salvas.map((pessoa) => ({
    nome: String(pessoa.nome || "").slice(0, 40),
    local: String(pessoa.local || ""),
    horario: String(pessoa.horario || ""),
    sabado: ["A", "B", "todos", "nenhum"].includes(pessoa.sabado) ? pessoa.sabado : "A",
  }));
  const nomes = new Set(lista.map((pessoa) => chaveNome(pessoa.nome)));
  EQUIPE_INICIAL.forEach((pessoa) => {
    if (!nomes.has(chaveNome(pessoa.nome))) lista.push(structuredClone(pessoa));
  });
  return lista;
}

function ordenarPessoas() {
  const total = diasNoMes(estado.ano, estado.mes);
  const blocos = estado.pessoas.map((pessoa, indice) => {
    const dias = {};
    for (let dia = 1; dia <= total; dia += 1) {
      const chave = `${indice}-${dia}`;
      if (Object.prototype.hasOwnProperty.call(estado.celulas, chave)) dias[dia] = estado.celulas[chave];
    }
    return { pessoa, dias };
  });
  blocos.sort((a, b) => chaveNome(a.pessoa.nome).localeCompare(chaveNome(b.pessoa.nome), "pt-BR"));
  const novas = {};
  blocos.forEach((bloco, indice) => {
    Object.entries(bloco.dias).forEach(([dia, valor]) => {
      novas[`${indice}-${dia}`] = valor;
    });
  });
  estado.pessoas = blocos.map((bloco) => bloco.pessoa);
  estado.celulas = novas;
}

function salvar() {
  const { pincel, busca, ...resto } = estado;
  localStorage.setItem(CHAVE, JSON.stringify(resto));
}

function ajustarNotas() {
  const campo = $("notas");
  if (!campo) return;
  campo.style.height = "auto";
  campo.style.height = `${Math.max(campo.scrollHeight, 72)}px`;
}

function diasNoMes(ano, mes) {
  return new Date(ano, mes, 0).getDate();
}

function diaSemana(ano, mes, dia) {
  return new Date(ano, mes - 1, dia).getDay();
}

function sabadosDoMes() {
  const lista = [];
  const total = diasNoMes(estado.ano, estado.mes);
  for (let dia = 1; dia <= total; dia += 1) {
    if (diaSemana(estado.ano, estado.mes, dia) === 6) lista.push(dia);
  }
  return lista;
}

function trabalhaNoSabado(pessoa, dia) {
  if (pessoa.sabado === "todos") return true;
  if (pessoa.sabado === "nenhum") return false;
  const indice = sabadosDoMes().indexOf(dia);
  if (pessoa.sabado === "A") return indice % 2 === 0;
  if (pessoa.sabado === "B") return indice % 2 === 1;
  return false;
}

function codigoBase(pessoa) {
  if (pessoa.local === "SUP") return "SUP";
  if (!pessoa.local || !pessoa.horario) return "";
  return `${pessoa.local}-${pessoa.horario}`;
}

function codigoSabado(pessoa) {
  if (!pessoa.local) return "";
  if (pessoa.local === "SUP") return "SUP";
  if (pessoa.horario === "H2") return `${pessoa.local}-H4`;
  return codigoBase(pessoa);
}

function codigoPadrao(pessoa, dia) {
  const semana = diaSemana(estado.ano, estado.mes, dia);
  if (semana === 0) return "D";
  if (!pessoa.local) return "";
  if (semana === 6) return trabalhaNoSabado(pessoa, dia) ? codigoSabado(pessoa) : "FO";
  return codigoBase(pessoa);
}

function classeCodigo(codigo, semana) {
  const classes = [];
  if (semana === 0) classes.push("domingo");
  else if (semana === 6) classes.push("sabado");
  const legendas = {
    D: "descanso",
    FO: "folga",
    FR: "feriado",
    FE: "ferias",
    LM: "medica",
    DC: "cronica",
    AF: "eleitoral",
    LA: "acompanhante",
    LP: "paternidade",
    SUP: "supervisao",
  };
  if (legendas[codigo]) classes.push(legendas[codigo]);
  else if (!codigo) classes.push("vazio");
  return classes.join(" ");
}

function detalheCodigo(codigo) {
  if (!codigo) return { sigla: "—", texto: "Sem posto definido" };
  const legenda = LEGENDAS.find(([sigla]) => sigla === codigo);
  if (legenda) return { sigla: legenda[0], texto: legenda[1] };
  const [local, horario] = String(codigo).split("-");
  const nomeLocal = LOCAIS.find(([sigla]) => sigla === local);
  const nomeHorario = HORARIOS.find((item) => item.id === horario);
  if (nomeLocal && nomeHorario) return { sigla: codigo, texto: `${nomeLocal[1]} · ${nomeHorario.texto}` };
  if (codigo === "SUP") return { sigla: "SUP", texto: "SUPERVISÃO" };
  return { sigla: codigo, texto: codigo };
}

function textoPincel(codigo) {
  const legenda = LEGENDAS.find(([sigla]) => sigla === codigo);
  if (legenda) return `${legenda[0]} — ${legenda[1]}`;
  const [local, horario] = String(codigo).split("-");
  const nomeLocal = LOCAIS.find(([sigla]) => sigla === local);
  const nomeHorario = HORARIOS.find((item) => item.id === horario);
  if (nomeLocal && nomeHorario) return `${codigo} — ${nomeLocal[1]}, ${nomeHorario.texto}`;
  return codigo;
}

function gerar() {
  ordenarPessoas();
  const total = diasNoMes(estado.ano, estado.mes);
  estado.celulas = {};
  estado.pessoas.forEach((pessoa, indice) => {
    for (let dia = 1; dia <= total; dia += 1) {
      estado.celulas[`${indice}-${dia}`] = codigoPadrao(pessoa, dia);
    }
  });
  estado.gerada = true;
  estado.alterada = false;
  salvar();
  renderTudo();
}

function pintarCelula(indice, dia) {
  if (!estado.gerada) return;
  if (diaSemana(estado.ano, estado.mes, dia) === 0) return;
  estado.celulas[`${indice}-${dia}`] = estado.pincel;
  salvar();
  renderGrade();
  renderBusca();
}

function pintarColuna(dia) {
  if (!estado.gerada) return;
  if (diaSemana(estado.ano, estado.mes, dia) === 0) return;
  estado.pessoas.forEach((_, indice) => {
    estado.celulas[`${indice}-${dia}`] = estado.pincel;
  });
  salvar();
  renderGrade();
  renderBusca();
}

function opcoes(lista, valor, vazio) {
  const inicio = vazio ? `<option value="">${vazio}</option>` : "";
  return inicio + lista.map(([id, rotulo]) => (
    `<option value="${id}"${id === valor ? " selected" : ""}>${rotulo}</option>`
  )).join("");
}

function diasDoGrupo(grupo) {
  return sabadosDoMes().filter((_, indice) => (grupo === "A" ? indice % 2 === 0 : indice % 2 === 1));
}

function textoGrupo(grupo) {
  const dias = diasDoGrupo(grupo);
  if (!dias.length) return `${grupo} — sem sábado neste mês`;
  const rotulo = dias.length === 1 ? "dia" : "dias";
  return `${grupo} — ${rotulo} ${dias.join(", ")}`;
}

function opcoesSabado(valor) {
  return opcoes([
    ["A", textoGrupo("A")],
    ["B", textoGrupo("B")],
    ["todos", "Todos os sábados do mês"],
    ["nenhum", "Folga em todos os sábados"],
  ], valor);
}

function renderEquipe() {
  const locais = [["SUP", "SUP — Supervisão"], ...LOCAIS.map(([id, nome]) => [id, `${id} — ${nome}`])];
  const horarios = HORARIOS.map((item) => [item.id, `${item.id} — ${item.texto}`]);
  const cabeca = "<tr><th>Nome</th><th>Local</th><th>Horário</th><th>Sábado neste mês</th><th>Posto na semana</th><th>Sábado trabalhado</th><th></th></tr>";
  const linhas = estado.pessoas.map((pessoa, indice) => {
    const semana = codigoBase(pessoa) || "—";
    const sabado = pessoa.local ? (pessoa.sabado === "nenhum" ? "FO" : codigoSabado(pessoa)) : "—";
    return `<tr>
      <td><input data-pessoa="${indice}" data-campo="nome" value="${escapeHtml(pessoa.nome)}" maxlength="40" aria-label="Nome"></td>
      <td><select data-pessoa="${indice}" data-campo="local" aria-label="Local de ${escapeHtml(pessoa.nome)}">${opcoes(locais, pessoa.local, "Definir")}</select></td>
      <td><select data-pessoa="${indice}" data-campo="horario" aria-label="Horário de ${escapeHtml(pessoa.nome)}" ${pessoa.local === "SUP" || !pessoa.local ? "disabled" : ""}>${opcoes(horarios, pessoa.horario, "—")}</select></td>
      <td><select data-pessoa="${indice}" data-campo="sabado" aria-label="Sábado de ${escapeHtml(pessoa.nome)}">${opcoesSabado(pessoa.sabado)}</select></td>
      <td>${semana}</td>
      <td>${pessoa.sabado === "todos" || pessoa.sabado === "A" || pessoa.sabado === "B" ? sabado : "FO"}</td>
      <td><button type="button" class="btn-tirar" data-remover="${indice}">Tirar</button></td>
    </tr>`;
  }).join("");
  $("tabela-equipe").innerHTML = cabeca + linhas;
}

function postosUsados() {
  const usados = new Set();
  estado.pessoas.forEach((pessoa) => {
    const base = codigoBase(pessoa);
    const sabado = codigoSabado(pessoa);
    if (base) usados.add(base);
    if (sabado && sabado !== "FO") usados.add(sabado);
  });
  return [...usados].sort();
}

function renderPaleta() {
  const codigos = [...new Set([...postosUsados(), "FO", "FE", "FR", "LM", "DC", "AF", "LA", "LP", "SUP"])];
  $("paleta").innerHTML = codigos.map((codigo) => (
    `<button type="button" class="chip${codigo === estado.pincel ? " ativo" : ""}" data-pincel="${codigo}">${codigo}</button>`
  )).join("");
  const locais = [["SUP", "SUP — Supervisão"], ...LOCAIS.map(([sigla, nome]) => [sigla, `${sigla} — ${nome}`])];
  $("posto-local").innerHTML = opcoes(locais, $("posto-local").value || "JP");
  $("posto-horario").innerHTML = opcoes(HORARIOS.map((item) => [item.id, item.id]), $("posto-horario").value || "H1");
}

function renderGrade() {
  const total = diasNoMes(estado.ano, estado.mes);
  const mes = MESES[estado.mes - 1];
  $("folha-periodo").textContent = `ASO · ${mes}/${estado.ano}`;
  let cabeca = `<tr><th class="nome-head">ASO<br>${String(estado.mes).padStart(2, "0")}/${String(estado.ano).slice(2)}</th>`;
  for (let dia = 1; dia <= total; dia += 1) {
    const semana = diaSemana(estado.ano, estado.mes, dia);
    cabeca += `<th class="${classeCodigo("", semana)}"><button type="button" class="dia-btn" data-coluna="${dia}" title="Preencher o dia ${dia}">${dia}<small>${SEMANA[semana]}</small></button></th>`;
  }
  cabeca += "</tr>";
  const termo = chaveNome(estado.busca);
  const corpo = estado.pessoas.map((pessoa, indice) => {
    const faixa = `faixa-${indice % 2}`;
    const achou = termo && chaveNome(pessoa.nome).includes(termo);
    const marca = termo ? (achou ? " destaque" : " apagada") : "";
    const supervisao = pessoa.local === "SUP" ? `<span class="marca-sup">Supervisão</span>` : "";
    let linha = `<tr class="${faixa}${marca}"><th class="nome">${escapeHtml(pessoa.nome || "—")}${supervisao}</th>`;
    for (let dia = 1; dia <= total; dia += 1) {
      const semana = diaSemana(estado.ano, estado.mes, dia);
      const codigo = estado.celulas[`${indice}-${dia}`] || "";
      const classe = classeCodigo(codigo, semana);
      linha += `<td class="${faixa} ${classe}"><button type="button" class="celula" data-pessoa="${indice}" data-dia="${dia}">${codigo}</button></td>`;
    }
    return `${linha}</tr>`;
  }).join("");
  $("grade").innerHTML = cabeca + corpo;
}

function classeLegenda(sigla) {
  return {
    D: "descanso",
    LM: "medica",
    DC: "cronica",
    FE: "ferias",
    FR: "feriado",
    AF: "eleitoral",
    LA: "acompanhante",
    LP: "paternidade",
    SUP: "supervisao",
    FO: "folga",
  }[sigla] || "";
}

function renderLegendas() {
  $("tabela-horarios").innerHTML = HORARIOS.map((item) => `<tr><td>${item.id}</td><td>${item.texto} · ${item.dias}</td></tr>`).join("");
  $("tabela-locais").innerHTML = LOCAIS.map(([sigla, nome]) => `<tr><td>${sigla}</td><td>${nome}</td></tr>`).join("");
  $("tabela-legendas").innerHTML = LEGENDAS.map(([sigla, nome]) => (
    `<tr><td class="legenda-cor ${classeLegenda(sigla)}">${sigla}</td><td>${nome}</td></tr>`
  )).join("");
}

function atualizarSabados() {
  const lista = sabadosDoMes();
  const grupoA = diasDoGrupo("A");
  const grupoB = diasDoGrupo("B");
  const mes = MESES[estado.mes - 1];
  const quantidade = lista.length === 1 ? "1 sábado" : `${lista.length} sábados`;
  $("regra-sabado").innerHTML = `<p class="sabado-contagem">${quantidade} em ${mes}</p><p>Dias: ${lista.join(", ") || "—"}.</p><p><strong>Grupo A</strong> trabalha ${grupoA.join(", ") || "—"}.</p><p><strong>Grupo B</strong> trabalha ${grupoB.join(", ") || "—"}.</p><p>Quem folga fica FO.</p>`;
}

function preencherNovaPessoa() {
  const locais = [["SUP", "SUP — Supervisão"], ...LOCAIS.map(([id, nome]) => [id, `${id} — ${nome}`])];
  const horarios = HORARIOS.map((item) => [item.id, `${item.id} — ${item.texto}`]);
  if (!$("nova-local").options.length) {
    $("nova-local").innerHTML = opcoes(locais, "JP", "Definir local");
    $("nova-horario").innerHTML = opcoes(horarios, "H1");
  }
  const sabado = $("nova-sabado").value || "A";
  $("nova-sabado").innerHTML = opcoesSabado(sabado);
  const semHorario = !$("nova-local").value || $("nova-local").value === "SUP";
  $("nova-horario").disabled = semHorario;
}

function adicionarPessoa(evento) {
  evento.preventDefault();
  const nome = $("nova-nome").value.trim().replace(/\s+/g, " ").toUpperCase();
  const erro = $("nova-erro");
  if (!nome) {
    erro.hidden = false;
    erro.textContent = "Informe o nome de quem chegou.";
    return;
  }
  if (estado.pessoas.some((pessoa) => chaveNome(pessoa.nome) === chaveNome(nome))) {
    erro.hidden = false;
    erro.textContent = "Essa pessoa já está na lista.";
    return;
  }
  const local = $("nova-local").value;
  const pessoa = {
    nome,
    local,
    horario: !local || local === "SUP" ? "" : $("nova-horario").value,
    sabado: $("nova-sabado").value || "A",
  };
  const indice = estado.pessoas.length;
  estado.pessoas.push(pessoa);
  const total = diasNoMes(estado.ano, estado.mes);
  for (let dia = 1; dia <= total; dia += 1) {
    estado.celulas[`${indice}-${dia}`] = codigoPadrao(pessoa, dia);
  }
  ordenarPessoas();
  estado.gerada = true;
  estado.alterada = false;
  $("nova-nome").value = "";
  erro.hidden = true;
  salvar();
  renderEquipe();
  renderPaleta();
  renderGrade();
  renderBusca();
}

function removerPessoa(indice) {
  const total = diasNoMes(estado.ano, estado.mes);
  const novas = {};
  let destino = 0;
  estado.pessoas.forEach((_, origem) => {
    if (origem === indice) return;
    for (let dia = 1; dia <= total; dia += 1) {
      novas[`${destino}-${dia}`] = estado.celulas[`${origem}-${dia}`] || "";
    }
    destino += 1;
  });
  estado.pessoas.splice(indice, 1);
  estado.celulas = novas;
  salvar();
  renderEquipe();
  renderPaleta();
  renderGrade();
  renderBusca();
}

function pessoasEncontradas() {
  const termo = chaveNome(estado.busca);
  if (!termo) return [];
  return estado.pessoas
    .map((pessoa, indice) => ({ pessoa, indice }))
    .filter(({ pessoa }) => chaveNome(pessoa.nome).includes(termo));
}

function renderBusca() {
  const painel = $("busca-resultado");
  const termo = estado.busca.trim();
  if (!termo) {
    painel.innerHTML = "<p class=\"busca-vazio\">Digite um nome da equipe para ver o posto e o horário de cada dia.</p>";
    return;
  }
  const achados = pessoasEncontradas();
  if (!achados.length) {
    painel.innerHTML = "<p class=\"busca-vazio\">Nenhuma pessoa com esse nome na equipe.</p>";
    return;
  }
  const total = diasNoMes(estado.ano, estado.mes);
  painel.innerHTML = achados.map(({ pessoa, indice }) => {
    const base = detalheCodigo(codigoBase(pessoa));
    const sabado = detalheCodigo(pessoa.local ? codigoSabado(pessoa) : "");
    const resumo = `<div class="consulta-topo"><p class="busca-resumo"><strong>${escapeHtml(pessoa.nome)}</strong> · semana: ${escapeHtml(base.sigla)} — ${escapeHtml(base.texto)}. Sábado trabalhado: ${escapeHtml(sabado.sigla)} — ${escapeHtml(sabado.texto)}.</p><button type="button" class="btn-primario btn-pdf-pessoa" data-pdf-pessoa="${indice}">Gerar PDF</button></div>`;
    if (achados.length > 3) return `<div class="consulta">${resumo}</div>`;
    const dias = [];
    for (let dia = 1; dia <= total; dia += 1) {
      const codigo = estado.celulas[`${indice}-${dia}`] || "";
      const info = detalheCodigo(codigo);
      const semana = SEMANA[diaSemana(estado.ano, estado.mes, dia)];
      dias.push(`<div class="consulta-dia ${classeCodigo(codigo, diaSemana(estado.ano, estado.mes, dia))}"><strong>${String(dia).padStart(2, "0")} ${semana}</strong><span>${escapeHtml(info.sigla)}</span><small>${escapeHtml(info.texto)}</small></div>`);
    }
    return `<div class="consulta">${resumo}<div class="consulta-dias">${dias.join("")}</div></div>`;
  }).join("");
}

function atualizarPincel() {
  const texto = estado.gerada
    ? `Pincel atual: ${textoPincel(estado.pincel)}. Domingo permanece em descanso.`
    : "Gere a escala para pintar as exceções.";
  $("pincel-atual").textContent = texto;
  $("aviso-grade").hidden = !estado.alterada;
}

function preencherPeriodo() {
  const hoje = new Date().getFullYear();
  const anos = [...new Set([estado.ano, hoje - 1, hoje, hoje + 1, hoje + 2])].sort();
  $("ano").innerHTML = anos.map((ano) => `<option value="${ano}"${ano === estado.ano ? " selected" : ""}>${ano}</option>`).join("");
  $("mes").innerHTML = MESES.map((nome, indice) => {
    const mes = indice + 1;
    return `<option value="${mes}"${mes === estado.mes ? " selected" : ""}>${nome}</option>`;
  }).join("");
}

function renderNotas() {
  const campo = $("notas");
  if (document.activeElement === campo) return;
  campo.value = estado.notas;
  ajustarNotas();
}

function renderTudo() {
  preencherPeriodo();
  preencherNovaPessoa();
  renderNotas();
  renderEquipe();
  renderPaleta();
  renderGrade();
  renderBusca();
  renderLegendas();
  atualizarSabados();
  atualizarPincel();
}

function escapeHtml(valor) {
  return String(valor).replace(/[&<>"']/g, (letra) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[letra]);
}

function entrar(evento) {
  evento.preventDefault();
  const usuario = $("usuario").value.trim().toLowerCase();
  const senha = $("senha").value;
  if (usuario !== USUARIO || senha !== SENHA) {
    $("acesso-erro").hidden = false;
    $("acesso-erro").textContent = "Usuário ou senha não conferem.";
    return;
  }
  sessionStorage.setItem(SESSAO, "1");
  abrir();
}

function abrir() {
  $("acesso").hidden = true;
  $("app").hidden = false;
  $("usuario-logado").textContent = USUARIO;
  if (!estado.gerada) gerar();
  else renderTudo();
}

function sair() {
  sessionStorage.removeItem(SESSAO);
  $("app").hidden = true;
  $("acesso").hidden = false;
  $("senha").value = "";
}

$("form-acesso").addEventListener("submit", entrar);
$("btn-sair").addEventListener("click", sair);
$("btn-pdf").addEventListener("click", gerarPdf);

function nomeArquivoPdf() {
  const mes = MESES[estado.mes - 1] || "escala";
  return `escala-${mes}-${estado.ano}.pdf`;
}

function opcoesPdf(opcoes) {
  return {
    margin: opcoes.margem,
    image: { type: "jpeg", quality: 0.95 },
    html2canvas: {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      windowWidth: opcoes.largura,
    },
    jsPDF: { unit: "mm", format: "a4", orientation: opcoes.orientacao },
    pagebreak: { mode: ["legacy"] },
  };
}

function prepararImagensPdf(elemento) {
  if (typeof LOGO_ESCALA !== "string") return;
  elemento.querySelectorAll("img").forEach((imagem) => {
    const origem = imagem.getAttribute("src") || "";
    if (origem.includes("cbtu-logo")) imagem.setAttribute("src", LOGO_ESCALA);
  });
}

function posicionarCaptura(elemento) {
  const overlay = document.querySelector(".html2pdf__overlay");
  const container = document.querySelector(".html2pdf__container");
  if (!overlay || !container) return null;
  const largura = Math.max(elemento.scrollWidth, elemento.offsetWidth) + 80;
  const altura = Math.max(elemento.scrollHeight, elemento.offsetHeight) + 80;
  overlay.style.overflow = "visible";
  overlay.style.position = "absolute";
  overlay.style.left = "0";
  overlay.style.top = "0";
  overlay.style.right = "auto";
  overlay.style.bottom = "auto";
  overlay.style.width = `${largura}px`;
  overlay.style.height = `${altura}px`;
  container.style.overflow = "visible";
  container.style.position = "absolute";
  container.style.left = "0";
  container.style.top = "0";
  container.style.right = "auto";
  container.style.margin = "0";
  container.style.width = "max-content";
  container.style.height = "auto";
  container.style.transform = "none";
  return container.getBoundingClientRect();
}

function salvarArquivoPdf(pdf, arquivo) {
  const url = URL.createObjectURL(pdf.output("blob"));
  const link = document.createElement("a");
  link.href = url;
  link.download = arquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function baixarPdf(elemento, arquivo, opcoes) {
  prepararImagensPdf(elemento);
  const host = $("pdf-host");
  host.replaceChildren();
  host.appendChild(elemento);
  const rolagemX = window.scrollX;
  const rolagemY = window.scrollY;
  window.scrollTo(0, 0);
  const observar = new MutationObserver(() => posicionarCaptura(elemento));
  observar.observe(document.body, { childList: true, subtree: true });
  try {
    await Promise.all([...elemento.querySelectorAll("img")].map((imagem) => imagem.decode().catch(() => {})));
    const ajustes = opcoesPdf(opcoes);
    const caixa = elemento.getBoundingClientRect();
    const larguraFolha = Math.ceil(Math.max(elemento.scrollWidth, elemento.offsetWidth, caixa.width)) + 24;
    const alturaFolha = Math.ceil(Math.max(elemento.scrollHeight, elemento.offsetHeight, caixa.height)) + 16;
    ajustes.html2canvas.scale = 2;
    ajustes.html2canvas.scrollX = 0;
    ajustes.html2canvas.scrollY = 0;
    ajustes.html2canvas.windowWidth = Math.max(larguraFolha + 80, window.innerWidth);
    ajustes.html2canvas.windowHeight = Math.max(alturaFolha + 80, window.innerHeight);
    ajustes.html2canvas.width = larguraFolha;
    ajustes.html2canvas.height = alturaFolha;
    ajustes.html2canvas.onclone = (documento) => {
      documento.documentElement.style.margin = "0";
      documento.body.style.margin = "0";
      documento.querySelectorAll(".html2pdf__container, .folha-pdf, .folha-pessoa").forEach((folha) => {
        folha.style.position = "relative";
        folha.style.left = "0";
        folha.style.top = "0";
        folha.style.right = "auto";
        folha.style.margin = "0";
        folha.style.transform = "none";
      });
      documento.querySelectorAll(".nome, .nome-head").forEach((celula) => {
        celula.style.position = "static";
        celula.style.left = "auto";
      });
    };
    if (opcoes.umaPagina) {
      ajustes.margin = 0;
      ajustes.jsPDF = {
        unit: "px",
        format: [larguraFolha, alturaFolha],
        orientation: larguraFolha >= alturaFolha ? "landscape" : "portrait",
        hotfixes: ["px_scaling"],
      };
    }
    const worker = html2pdf().set({ ...ajustes, filename: arquivo }).from(elemento);
    if (opcoes.umaPagina) {
      await worker.toContainer();
      const origem = posicionarCaptura(elemento);
      if (origem) {
        ajustes.html2canvas.x = origem.left;
        ajustes.html2canvas.y = origem.top;
      }
      await worker.toCanvas();
      const tela = await worker.get("canvas");
      await worker.toPdf();
      const pdf = await worker.get("pdf");
      const total = pdf.internal.getNumberOfPages();
      for (let pagina = total; pagina >= 1; pagina -= 1) pdf.deletePage(pagina);
      pdf.addPage("a4", "landscape");
      const largura = pdf.internal.pageSize.getWidth();
      const altura = pdf.internal.pageSize.getHeight();
      const margem = 4;
      const utilLargura = largura - margem * 2;
      const utilAltura = altura - margem * 2;
      const proporcao = Math.min(utilLargura / tela.width, utilAltura / tela.height);
      const desenhoLargura = tela.width * proporcao;
      const desenhoAltura = tela.height * proporcao;
      const x = (largura - desenhoLargura) / 2;
      const y = (altura - desenhoAltura) / 2;
      pdf.addImage(tela.toDataURL("image/jpeg", 0.95), "JPEG", x, y, desenhoLargura, desenhoAltura);
      salvarArquivoPdf(pdf, arquivo);
      return true;
    }
    await worker.save();
    return true;
  } finally {
    observar.disconnect();
    window.scrollTo(rolagemX, rolagemY);
    host.replaceChildren();
  }
}

async function gerarPdf() {
  if (!estado.gerada) gerar();
  const botao = $("btn-pdf");
  botao.disabled = true;
  botao.textContent = "Gerando PDF…";
  const clone = $("folha").cloneNode(true);
  clone.removeAttribute("id");
  clone.classList.add("folha-pdf");
  clone.querySelectorAll("[id]").forEach((elemento) => elemento.removeAttribute("id"));
  clone.querySelectorAll(".no-print").forEach((elemento) => elemento.remove());
  clone.querySelectorAll("tr").forEach((linha) => linha.classList.remove("destaque", "apagada"));
  const notas = clone.querySelector("textarea");
  if (notas) {
    const bloco = document.createElement("div");
    bloco.className = "notas";
    bloco.textContent = $("notas").value;
    notas.replaceWith(bloco);
  }
  try {
    await baixarPdf(clone, nomeArquivoPdf(), { margem: 0, largura: 1600, orientacao: "landscape", umaPagina: true });
  } catch {
    botao.textContent = "Não foi possível gerar";
    await new Promise((resolver) => setTimeout(resolver, 1600));
  } finally {
    botao.disabled = false;
    botao.textContent = "Gerar PDF";
  }
}

function nomeArquivoPessoa(pessoa) {
  const mes = MESES[estado.mes - 1] || "escala";
  const nome = chaveNome(pessoa.nome).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pessoa";
  return `escala-${nome}-${mes}-${estado.ano}.pdf`;
}

function folhaDaPessoa(indice) {
  const pessoa = estado.pessoas[indice];
  const total = diasNoMes(estado.ano, estado.mes);
  const mes = MESES[estado.mes - 1];
  const base = detalheCodigo(codigoBase(pessoa));
  const sabado = detalheCodigo(pessoa.local ? codigoSabado(pessoa) : "");
  const artigo = document.createElement("article");
  artigo.className = "folha-pessoa";
  const cartoes = [];
  const usados = [];
  for (let dia = 1; dia <= total; dia += 1) {
    const semana = diaSemana(estado.ano, estado.mes, dia);
    const codigo = estado.celulas[`${indice}-${dia}`] || "";
    const info = detalheCodigo(codigo);
    if (codigo && !usados.includes(codigo)) usados.push(codigo);
    cartoes.push(`<div class="pessoa-cartao ${classeCodigo(codigo, semana)}"><strong>${String(dia).padStart(2, "0")} ${SEMANA[semana]}</strong><span>${escapeHtml(info.sigla)}</span><small>${escapeHtml(info.texto)}</small></div>`);
  }
  const legenda = usados.map((codigo) => {
    const info = detalheCodigo(codigo);
    return `<span class="pessoa-chip ${classeLegenda(codigo)}"><b>${escapeHtml(info.sigla)}</b> ${escapeHtml(info.texto)}</span>`;
  }).join("");
  artigo.innerHTML = `
    <header class="pessoa-topo">
      <img src="assets/cbtu-logo.png" alt="Companhia Brasileira de Trens Urbanos — CBTU">
      <div>
        <p class="pessoa-area">Segurança Operacional · ASO</p>
        <h1>${escapeHtml(pessoa.nome || "—")}</h1>
        <p class="pessoa-periodo">${mes}/${estado.ano}</p>
      </div>
    </header>
    <p class="pessoa-resumo">Semana: <strong>${escapeHtml(base.sigla)}</strong> — ${escapeHtml(base.texto)}. Sábado trabalhado: <strong>${escapeHtml(sabado.sigla)}</strong> — ${escapeHtml(sabado.texto)}.</p>
    <div class="pessoa-cartoes">${cartoes.join("")}</div>
    <div class="pessoa-legendas">${legenda}</div>
    <p class="pessoa-rodape">Escala individual · CBTU João Pessoa</p>
  `;
  return artigo;
}

async function gerarPdfPessoa(indice, botao) {
  const pessoa = estado.pessoas[indice];
  if (!pessoa) return;
  botao.disabled = true;
  botao.textContent = "Gerando PDF…";
  let falhou = false;
  try {
    await baixarPdf(folhaDaPessoa(indice), nomeArquivoPessoa(pessoa), {
      margem: 0,
      largura: 1000,
      orientacao: "landscape",
      umaPagina: true,
    });
  } catch {
    falhou = true;
  } finally {
    botao.disabled = false;
    botao.textContent = falhou ? "Não foi possível gerar" : "Gerar PDF";
  }
  if (falhou) {
    setTimeout(() => {
      if (botao.isConnected) botao.textContent = "Gerar PDF";
    }, 2000);
  }
}
$("notas").addEventListener("input", () => {
  estado.notas = $("notas").value;
  salvar();
  ajustarNotas();
});
window.addEventListener("beforeprint", ajustarNotas);
$("btn-gerar").addEventListener("click", gerar);

function escolherPainel(nome) {
  const aberto = document.querySelector(".menu-acoes button.ativo");
  const fechar = aberto && aberto.dataset.painel === nome;
  document.querySelectorAll(".menu-acoes button").forEach((botao) => {
    const ativo = !fechar && botao.dataset.painel === nome;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", ativo ? "true" : "false");
  });
  $("painel-consulta").hidden = fechar || nome !== "consulta";
  $("painel-nova").hidden = fechar || nome !== "nova";
  if (!fechar && nome === "consulta") $("busca").focus();
  if (!fechar && nome === "nova") $("nova-nome").focus();
}

document.querySelector(".menu-acoes").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-painel]");
  if (!botao) return;
  escolherPainel(botao.dataset.painel);
});

function aoMudarPeriodo() {
  const ano = Number($("ano").value);
  const mes = Number($("mes").value);
  if (!ano || !mes) return;
  estado.ano = ano;
  estado.mes = mes;
  gerar();
}

$("mes").addEventListener("change", aoMudarPeriodo);
$("ano").addEventListener("change", aoMudarPeriodo);
$("form-pessoa").addEventListener("submit", adicionarPessoa);
$("nova-local").addEventListener("change", preencherNovaPessoa);
$("tabela-equipe").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-remover]");
  if (!botao) return;
  removerPessoa(Number(botao.dataset.remover));
});

$("busca-resultado").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-pdf-pessoa]");
  if (!botao) return;
  gerarPdfPessoa(Number(botao.dataset.pdfPessoa), botao);
});

$("busca").addEventListener("input", () => {
  estado.busca = $("busca").value;
  renderGrade();
  renderBusca();
  const linha = document.querySelector("#grade tr.destaque");
  if (linha) linha.scrollIntoView({ block: "nearest", inline: "nearest" });
});

$("tabela-equipe").addEventListener("change", (evento) => {
  const campo = evento.target.dataset.campo;
  const indice = Number(evento.target.dataset.pessoa);
  const pessoa = estado.pessoas[indice];
  if (!pessoa || !campo) return;
  pessoa[campo] = evento.target.value;
  if (campo === "local") {
    if (pessoa.local === "SUP" || !pessoa.local) pessoa.horario = "";
    else if (!pessoa.horario) pessoa.horario = "H1";
  }
  if (campo === "nome") ordenarPessoas();
  if (estado.gerada) estado.alterada = true;
  salvar();
  renderEquipe();
  renderPaleta();
  renderGrade();
  renderBusca();
});

$("tabela-equipe").addEventListener("input", (evento) => {
  if (evento.target.dataset.campo !== "nome") return;
  const pessoa = estado.pessoas[Number(evento.target.dataset.pessoa)];
  if (!pessoa) return;
  pessoa.nome = evento.target.value;
  if (estado.gerada) estado.alterada = true;
  salvar();
  renderGrade();
  renderBusca();
  atualizarPincel();
});

$("paleta").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-pincel]");
  if (!botao) return;
  estado.pincel = botao.dataset.pincel;
  renderPaleta();
  atualizarPincel();
});

$("usar-posto").addEventListener("click", () => {
  const local = $("posto-local").value;
  const horario = $("posto-horario").value;
  estado.pincel = local === "SUP" ? "SUP" : `${local}-${horario}`;
  renderPaleta();
  atualizarPincel();
});

$("grade").addEventListener("click", (evento) => {
  const coluna = evento.target.closest("[data-coluna]");
  if (coluna) {
    pintarColuna(Number(coluna.dataset.coluna));
    return;
  }
  const celula = evento.target.closest("[data-dia]");
  if (!celula) return;
  pintarCelula(Number(celula.dataset.pessoa), Number(celula.dataset.dia));
});

if (!$("folha").querySelector(".selo")) {
  const selo = document.createElement("div");
  selo.className = "selo";
  selo.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V8a3 3 0 0 0-6 0v2z"/></svg> Produto privado · criado por Ewerton Alexander`;
  $("folha").appendChild(selo);
}

if (estado.gerada) {
  const total = diasNoMes(estado.ano, estado.mes);
  let mudou = false;
  estado.pessoas.forEach((pessoa, indice) => {
    if (estado.celulas[`${indice}-1`] !== undefined) return;
    for (let dia = 1; dia <= total; dia += 1) {
      estado.celulas[`${indice}-${dia}`] = codigoPadrao(pessoa, dia);
    }
    mudou = true;
  });
  if (mudou) salvar();
}

if (sessionStorage.getItem(SESSAO) === "1") abrir();
