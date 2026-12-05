// ===== 1. DADOS =====
let disciplinas = JSON.parse(localStorage.getItem("disciplinas")) || [];

function salvar() {
    localStorage.setItem("disciplinas", JSON.stringify(disciplinas));
}

// ===== 2. ELEMENTOS DO HTML =====
const formDisciplina = document.getElementById("form-disciplina");
const inputNome = document.getElementById("nome-disciplina");
const listaDisciplinas = document.getElementById("lista-disciplinas");
const mensagemVazia = document.getElementById("mensagem-vazia");
const totalDisciplinas = document.getElementById("total-disciplinas");
const totalAssuntos = document.getElementById("total-assuntos");
const totalConcluidos = document.getElementById("total-concluidos");
const progressoGeral = document.getElementById("progresso-geral");

// ===== 3. FUNÇÕES AUXILIARES =====
function calcularPorcentagem(concluidos, total) {
    if (total === 0) return 0;
    return Math.round((concluidos / total) * 100);
}

function contarConcluidos(assuntos) {
    return assuntos.filter(function (a) {
        return a.status === "concluido";
    }).length;
}

// Evita que texto digitado vire código HTML
function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

// ===== 4. ATUALIZAR OS INDICADORES DO PAINEL =====
function atualizarIndicadores() {
    let assuntos = 0;
    let concluidos = 0;

    disciplinas.forEach(function (d) {
        assuntos += d.assuntos.length;
        concluidos += contarConcluidos(d.assuntos);
    });

    totalDisciplinas.textContent = disciplinas.length;
    totalAssuntos.textContent = assuntos;
    totalConcluidos.textContent = concluidos;
    progressoGeral.textContent = calcularPorcentagem(concluidos, assuntos) + "%";
}

// ===== 5. DESENHAR A LISTA NA TELA =====
function renderizar() {
    listaDisciplinas.innerHTML = "";
    mensagemVazia.style.display = disciplinas.length === 0 ? "block" : "none";

    disciplinas.forEach(function (disciplina) {
        const total = disciplina.assuntos.length;
        const concluidos = contarConcluidos(disciplina.assuntos);
        const porcentagem = calcularPorcentagem(concluidos, total);

        let htmlAssuntos = "";
        disciplina.assuntos.forEach(function (a) {
            htmlAssuntos += `
                <li class="assunto ${a.status}">
                    <span>${escapar(a.nome)}</span>
                    <select onchange="mudarStatus(${disciplina.id}, ${a.id}, this.value)">
                        <option value="nao-iniciado" ${a.status === "nao-iniciado" ? "selected" : ""}>Não iniciado</option>
                        <option value="andamento" ${a.status === "andamento" ? "selected" : ""}>Em andamento</option>
                        <option value="concluido" ${a.status === "concluido" ? "selected" : ""}>Concluído</option>
                    </select>
                    <button onclick="excluirAssunto(${disciplina.id}, ${a.id})">Excluir</button>
                </li>`;
        });

        const card = document.createElement("div");
        card.className = "card-disciplina";
        card.innerHTML = `
            <h3>${escapar(disciplina.nome)}</h3>
            <p>${concluidos} de ${total} assuntos concluídos (${porcentagem}%)</p>
            <progress value="${porcentagem}" max="100"></progress>
            <ul>${htmlAssuntos}</ul>
            <form onsubmit="adicionarAssunto(event, ${disciplina.id})">
                <input type="text" placeholder="Novo assunto" required>
                <button type="submit">Adicionar assunto</button>
            </form>
            <button onclick="excluirDisciplina(${disciplina.id})">Excluir disciplina</button>
        `;
        listaDisciplinas.appendChild(card);
    });

    atualizarIndicadores();
}

// ===== 6. AÇÕES =====
formDisciplina.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const nome = inputNome.value.trim();

    if (nome === "") {
        alert("Digite o nome da disciplina.");
        return;
    }

    disciplinas.push({ id: Date.now(), nome: nome, assuntos: [] });
    salvar();
    renderizar();
    inputNome.value = "";
});

function adicionarAssunto(evento, idDisciplina) {
    evento.preventDefault();
    const input = evento.target.querySelector("input");
    const nome = input.value.trim();

    if (nome === "") {
        alert("Digite o nome do assunto.");
        return;
    }

    const disciplina = disciplinas.find(function (d) {
        return d.id === idDisciplina;
    });
    disciplina.assuntos.push({ id: Date.now(), nome: nome, status: "nao-iniciado" });
    salvar();
    renderizar();
}

function mudarStatus(idDisciplina, idAssunto, novoStatus) {
    const disciplina = disciplinas.find(function (d) { return d.id === idDisciplina; });
    const assunto = disciplina.assuntos.find(function (a) { return a.id === idAssunto; });
    assunto.status = novoStatus;
    salvar();
    renderizar();
}

function excluirAssunto(idDisciplina, idAssunto) {
    const disciplina = disciplinas.find(function (d) { return d.id === idDisciplina; });
    disciplina.assuntos = disciplina.assuntos.filter(function (a) { return a.id !== idAssunto; });
    salvar();
    renderizar();
}

function excluirDisciplina(idDisciplina) {
    if (!confirm("Excluir esta disciplina e todos os seus assuntos?")) return;
    disciplinas = disciplinas.filter(function (d) { return d.id !== idDisciplina; });
    salvar();
    renderizar();
}

// ===== 7. INICIAR =====
renderizar();