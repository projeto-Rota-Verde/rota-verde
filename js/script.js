// =================================================================
// 1. DADOS DOS PONTOS DE COLETA
// =================================================================

// Monta o link do mapa do Google para um bairro de Viçosa
const mapaBairro = (bairro) =>
    `https://www.google.com/maps?q=${encodeURIComponent(bairro + ", Viçosa - MG")}&output=embed`;

// Cada bairro tem: nome do ponto, telefone, materiais que aceita e o mapa
const pontosColeta = {
    "laranjal": { nome: "Cooperativa Recicla Laranjal", telefone: "(31) 99999-1111", materiais: ["plastico", "papel", "papelao", "metal"], mapa: mapaBairro("Laranjal") },
    "centro": { nome: "Ponto Verde Centro", telefone: "(31) 99999-2222", materiais: ["papel", "papelao", "vidro"], mapa: mapaBairro("Centro") },
    "santo-antonio": { nome: "Eco Santo Antônio", telefone: "(31) 99999-3333", materiais: ["plastico", "vidro", "metal"], mapa: mapaBairro("Santo Antônio") },
    "clelia-bernardes": { nome: "Recicla Clélia", telefone: "(31) 99999-4444", materiais: ["plastico", "papel", "metal"], mapa: mapaBairro("Clélia Bernardes") },
    "silvestre": { nome: "Cooperativa Silvestre", telefone: "(31) 99999-5555", materiais: ["papelao", "vidro", "metal"], mapa: mapaBairro("Silvestre") }
};

// Nomes bonitos (com acento) para mostrar na tela
const nomesMaterial = {
    plastico: "Plástico",
    papel: "Papel",
    papelao: "Papelão",
    vidro: "Vidro",
    metal: "Metal"
};

// =================================================================
// 2. ELEMENTOS DA TELA
// =================================================================
const botoesFiltro = document.querySelectorAll('.filtro');              // botões de material
const selectBairro = document.querySelector('#select-bairro');         // lista de bairros
const mapaContainer = document.querySelector('.mapa-container');       // caixa do mapa + cards
const iframeMapa = document.querySelector('.mapa iframe');             // o mapa do Google
const nomeColetor = document.querySelector('#nome-coletor');           // nome do ponto
const tipoColetor = document.querySelector('#tipo-coletor');           // "Aceita: ..."
const telefoneColetor = document.querySelector('#telefone-coletor');   // telefone
const avisoColeta = document.querySelector('#aviso-coleta');           // aviso "não tem ponto"

// Garante que o mapa nasça escondido
mapaContainer.style.display = "none";

// =================================================================
// 3. ESTADO ATUAL
// =================================================================
let bairroSelecionado = "";     // bairro escolhido no select
let materialSelecionado = "";   // material clicado nos filtros
let timerEsconder;              // cronômetro do sumiço do mapa (para poder cancelar)
let timerAviso;                 // cronômetro do aparecimento do aviso (para poder cancelar)

// =================================================================
// 4. FUNÇÕES AUXILIARES
// =================================================================

// Mostra ou esconde o aviso. "espera" = quantos ms esperar antes de mostrar.
function mostrarAviso(mostrar, espera = 0) {
    clearTimeout(timerAviso);                           // cancela um aviso que estava agendado
    if (!mostrar) {
        avisoColeta.style.display = "none";             // esconde na hora
        avisoColeta.classList.remove("animar-aviso");   // tira a animação
        return;
    }
    timerAviso = setTimeout(() => {
        avisoColeta.style.display = "block";            // mostra depois da espera
        avisoColeta.classList.remove("animar-aviso");   // reinicia a animação
        void avisoColeta.offsetWidth;                   // força o navegador a desenhar antes
        avisoColeta.classList.add("animar-aviso");      // aparece subindo suavemente
    }, espera);
}
// Faz o mapa se recolher (animação de descer) e sumir de verdade
function esconderMapa() {
    // Se já está escondido, não faz nada
    if (mapaContainer.style.display === "none") return;

    // Se já está saindo, não reinicia a saída
    if (mapaContainer.classList.contains("animar-saida")) return;

    // Troca a animação de entrada pela de saída
    mapaContainer.classList.remove("animar-entrada");
    mapaContainer.classList.add("animar-saida");

    // Espera 400ms (tempo da animação no CSS) para sumir de verdade
    clearTimeout(timerEsconder);
    timerEsconder = setTimeout(() => {
        mapaContainer.style.display = "none";
        mapaContainer.classList.remove("animar-saida");
    }, 400);

}


// =================================================================
// 5. FUNÇÃO DE ATUALIZAR (decide: mostra o mapa, o aviso ou nada)
// =================================================================
function atualizarResultado() {
    const ponto = pontosColeta[bairroSelecionado];
    const materialValido = ponto && ponto.materiais.includes(materialSelecionado);

    // CASO 1: falta bairro, falta material, ou o bairro não aceita esse material
    if (!bairroSelecionado || !materialSelecionado || !materialValido) {
        const deveAvisar = bairroSelecionado && materialSelecionado && !materialValido;
        const mapaEstavaNaTela = mapaContainer.style.display !== "none";

        esconderMapa();

        // Se o mapa estava na tela, espera ele terminar de descer (400ms) para mostrar o aviso
        mostrarAviso(deveAvisar, mapaEstavaNaTela ? 400 : 0);
        return;
    }

    // CASO 2: tudo certo, então mostra o mapa
    mostrarAviso(false);                                    // esconde o aviso

    // Preenche os dados
    nomeColetor.textContent = ponto.nome;
    tipoColetor.textContent = "Aceita: " + nomesMaterial[materialSelecionado];
    telefoneColetor.textContent = ponto.telefone;

    // Só troca o mapa se for diferente (evita recarregar à toa)
    if (iframeMapa.src !== ponto.mapa) {
        iframeMapa.src = ponto.mapa;
    }

    // Se o mapa já está na tela (e não está saindo), só atualiza o texto, sem refazer a animação
    const jaVisivel = mapaContainer.style.display === "grid" && !mapaContainer.classList.contains("animar-saida");
    if (jaVisivel) return;

    // Cancela o sumiço, caso o mapa estivesse saindo
    clearTimeout(timerEsconder);

    // Mostra na tela e reinicia as classes de animação
    mapaContainer.style.display = "grid";
    mapaContainer.classList.remove("animar-saida", "animar-entrada");

    // Força o navegador a "desenhar" o mapa antes da animação (evita o pisca)
    void mapaContainer.offsetWidth;
    mapaContainer.classList.add("animar-entrada");
}

// =================================================================
// 6. EVENTOS
// =================================================================

// Clique nos filtros de material
botoesFiltro.forEach(botao => {
    botao.addEventListener('click', () => {
        botoesFiltro.forEach(b => b.classList.remove('ativo'));     // tira o destaque dos outros
        botao.classList.add('ativo');                               // destaca o clicado

        materialSelecionado = botao.dataset.material;               // guarda qual material foi
        atualizarResultado();                                       // decide o que mostrar
    });
});

// Troca de bairro no select
selectBairro.addEventListener('change', () => {
    bairroSelecionado = selectBairro.value;

    // Zera os filtros de material
    botoesFiltro.forEach(b => b.classList.remove('ativo'));
    materialSelecionado = "";

    mostrarAviso(false);    // esconde o aviso na hora
    esconderMapa();         // o mapa se recolhe
});

// Clicar na bolinha verde abre a lista de bairros
document.querySelector('.barra-busca button').addEventListener('click', () => {
    if (selectBairro.showPicker) {
        selectBairro.showPicker();      // abre o select (navegadores novos)
    } else {
        selectBairro.focus();           // plano B para navegadores antigos
    }
});

