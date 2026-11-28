// =================================================================
// ROTA VERDE · SUMÁRIO DO JAVASCRIPT
// =================================================================
//  1. Cabeçalho ........ menu responsivo e texto do logo ao rolar   (.header)
//  2. Ponto de coleta .. dados, elementos, estado, funções e eventos (#ponto-coleta)
//  3. Lista de bairros . seletor personalizado com seta que gira     (#seletor-bairro)
//  4. Sobre nós ........ seção recolhível                            (#sobre-nos)
//  5. Ajuda ............ modal de tutorial e botão "?"               (#modal-ajuda)
// =================================================================
// COMO LER: segue a mesma ordem do HTML e do CSS.
// ATENÇÃO: a seção 3 usa elementos e o evento "change" da seção 2,
// então a seção 2 deve continuar antes da 3.
// =================================================================

// =================================================================
// 1. CABEÇALHO (MENU RESPONSIVO E EFEITO AO ROLAR)
// =================================================================
const header = document.querySelector(".header");
const botaoMenu = document.querySelector(".btn-menu-mobile");

// ----- MENU RESPONSIVO (botão "Menu" no celular) -----
if (header && botaoMenu) {
    // Clicar no botão abre ou fecha o menu (o CSS vê a classe "menu-aberto")
    botaoMenu.addEventListener("click", () => {
        const aberto = header.classList.toggle("menu-aberto");  // liga/desliga a classe e diz se ficou aberto

        botaoMenu.setAttribute("aria-expanded", aberto);        // avisa leitores de tela
    });

    // Clicar em um link do menu fecha o menu
    document.querySelectorAll(".navbar a").forEach(link => {
        link.addEventListener("click", () => {
            header.classList.remove("menu-aberto");
            botaoMenu.setAttribute("aria-expanded", "false");
        });
    });
}

// ----- CABEÇALHO: ao rolar, o texto "rota verde" some e fica só o ícone -----
if (header) {
    let esperando = false;

    const atualizarCabecalho = () => {
        const y = window.scrollY;
        if (y > 40) header.classList.add("rolou");        // desceu: encolhe
        else if (y < 10) header.classList.remove("rolou"); // voltou ao topo: volta ao normal
        esperando = false;
    };

    window.addEventListener("scroll", () => {
        if (!esperando) {
            esperando = true;
            requestAnimationFrame(atualizarCabecalho);   // roda uma vez por quadro
        }
    }, { passive: true });

    atualizarCabecalho();                                // já ajusta ao carregar a página
}

// =================================================================
// 2. PONTO DE COLETA (DADOS, FILTROS, AVISO E MAPA)
// =================================================================

// =================================================================
// 2.1 DADOS DOS PONTOS DE COLETA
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
// 2.2 ELEMENTOS DA TELA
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
// 2.3 ESTADO ATUAL
// =================================================================
let bairroSelecionado = "";     // bairro escolhido no select
let materialSelecionado = "";   // material clicado nos filtros
let timerEsconder;              // cronômetro do sumiço do mapa (para poder cancelar)
let timerAviso;                 // cronômetro do aparecimento do aviso (para poder cancelar)

// =================================================================
// 2.4 FUNÇÕES AUXILIARES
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
// 2.5 FUNÇÃO DE ATUALIZAR (decide: mostra o mapa, o aviso ou nada)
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
// 2.6 EVENTOS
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

// =================================================================
// 3. LISTA DE BAIRROS PERSONALIZADA (lista arredondada + seta que gira)
// =================================================================
const seletorBairro = document.querySelector('#seletor-bairro');     // caixa que envolve a barra e a lista
const barraBusca = document.querySelector('.barra-busca');           // a barra (pílula)
const botaoSeta = document.querySelector('.barra-busca button');     // a bolinha verde com a seta
const textoBairro = document.querySelector('#texto-bairro');         // texto mostrado dentro da barra
const listaBairros = document.querySelector('#lista-bairros');       // a lista que abre
const itensBairro = listaBairros.querySelectorAll('li');             // cada bairro da lista

// ----- Funções: abrir, fechar e escolher -----

// Abre a lista (a seta gira porque o CSS vê a classe "aberto")
function abrirLista(focarItem) {
    seletorBairro.classList.add('aberto');                           // liga a classe "aberto"
    botaoSeta.setAttribute('aria-expanded', 'true');                 // avisa leitores de tela que abriu
    if (focarItem) {                                                 // se abriu pelo teclado...
        void listaBairros.offsetWidth;                               // força o navegador a mostrar a lista antes (senão o foco falha)
        const alvo = listaBairros.querySelector('li.selecionado') || itensBairro[0];
        alvo.focus();                                                // ...leva o foco para o item atual
    }
}

// Fecha a lista (a seta volta ao normal)
function fecharLista() {
    seletorBairro.classList.remove('aberto');                        // tira a classe "aberto"
    botaoSeta.setAttribute('aria-expanded', 'false');                // avisa leitores de tela que fechou
}

// Escolhe um bairro da lista
function escolherBairro(item) {
    const valor = item.dataset.valor;                                // ex.: "laranjal" (vazio = nenhum)

    itensBairro.forEach(i => {                                       // limpa a marcação de todos
        i.classList.remove('selecionado');
        i.setAttribute('aria-selected', 'false');
    });
    item.setAttribute('aria-selected', 'true');                      // marca o escolhido para leitores de tela
    if (valor !== '') item.classList.add('selecionado');             // destaque verde (menos no "Selecione")

    textoBairro.textContent = item.textContent;                      // mostra o nome na barra
    textoBairro.classList.toggle('vazio', valor === '');             // cinza se não escolheu nada

    selectBairro.value = valor;                                      // guarda no select escondido
    selectBairro.dispatchEvent(new Event('change'));                 // avisa o código da seção 2.6 (zera filtros, esconde mapa)

    fecharLista();                                                   // fecha a lista
    botaoSeta.focus();                                               // devolve o foco para a bolinha
}

// ----- Eventos: mouse e teclado -----

// Clicar na barra (ou na bolinha) abre/fecha a lista
barraBusca.addEventListener('click', (e) => {
    if (seletorBairro.classList.contains('aberto')) {
        fecharLista();                                               // se estava aberta, fecha
    } else {
        abrirLista(e.detail === 0);                                  // detail 0 = veio do teclado (Enter/Espaço)
    }
});

// Teclado na bolinha: seta pra baixo abre, Esc fecha
botaoSeta.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
        e.preventDefault();                                          // não rola a página
        abrirLista(true);                                            // abre e foca no item
    } else if (e.key === 'Escape') {
        fecharLista();                                               // fecha
    }
});

// Cada item: clique e teclado
itensBairro.forEach(item => {
    item.addEventListener('click', () => escolherBairro(item));      // clique escolhe

    item.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            (item.nextElementSibling || item).focus();               // próximo item
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            (item.previousElementSibling || item).focus();           // item anterior
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            escolherBairro(item);                                    // Enter ou Espaço escolhe
        } else if (e.key === 'Escape') {
            fecharLista();                                           // Esc fecha
            botaoSeta.focus();                                       // e volta o foco para a bolinha
        } else if (e.key === 'Tab') {
            fecharLista();                                           // Tab sai da lista
        }
    });
});

// Clicar fora da lista fecha
document.addEventListener('click', (e) => {
    if (!seletorBairro.contains(e.target)) fecharLista();            // clique fora = fecha
});

// =================================================================
// 4. SOBRE NÓS RECOLHÍVEL
// =================================================================
const sobreNos = document.querySelector("#sobre-nos");               // a seção inteira
const sobreToggle = document.querySelector(".sobre-toggle");         // o botão +/× do título
let timerSobre;                                                      // cronômetro do "aberto-fim" (para poder cancelar)

// Abre (true) ou fecha (false) a seção
function alternarSobre(abrir) {
    if (!sobreNos || !sobreToggle) return;
    clearTimeout(timerSobre);                                        // cancela o "aberto-fim" que estava agendado
    if (abrir) {
        sobreNos.classList.add("aberto");                            // o CSS desliza o conteúdo para baixo
        sobreToggle.setAttribute("aria-expanded", "true");           // avisa leitores de tela que abriu
        timerSobre = setTimeout(() => sobreNos.classList.add("aberto-fim"), 400);  // depois da animação, libera o overflow (para as etiquetas da equipe aparecerem)
    } else {
        sobreNos.classList.remove("aberto-fim");                     // volta a cortar o overflow antes de fechar
        void sobreNos.offsetWidth;                                   // força o navegador a aplicar isso antes de fechar
        sobreNos.classList.remove("aberto");                         // o CSS recolhe o conteúdo
        sobreToggle.setAttribute("aria-expanded", "false");          // avisa leitores de tela que fechou
    }
}

// Clicar no botão alterna entre aberto e fechado
sobreToggle?.addEventListener("click", () => {
    alternarSobre(!sobreNos.classList.contains("aberto"));
});

// Clicar em "Sobre nós" no menu ou no rodapé já abre a seção
document.querySelectorAll('a[href="#sobre-nos"]').forEach(link => {
    link.addEventListener("click", () => alternarSobre(true));
});

// =================================================================
// 5. AJUDA (MODAL DE TUTORIAL DO SITE)
// =================================================================
const botaoAjuda = document.querySelector('.btn-ajuda');                         // botão "?"
const modalAjuda = document.querySelector('#modal-ajuda');                       // fundo escuro + caixa do tutorial
const fecharModalAjuda = document.querySelector('#fechar-modal-ajuda');         // botão "×"
const entendiModalAjuda = document.querySelector('#entendi-modal-ajuda');       // botão "Entendi"

// Abre o modal e leva o foco para o botão de fechar
function abrirModalAjuda() {
    if (!modalAjuda) return;
    modalAjuda.hidden = false;
    fecharModalAjuda?.focus();
}

// Fecha o modal e devolve o foco para o botão "?"
function fecharModalAjudaFn() {
    if (!modalAjuda || modalAjuda.hidden) return;
    modalAjuda.hidden = true;
    botaoAjuda?.focus();
}

// Botões: "?" abre; "×" e "Entendi" fecham
botaoAjuda?.addEventListener('click', abrirModalAjuda);
fecharModalAjuda?.addEventListener('click', fecharModalAjudaFn);
entendiModalAjuda?.addEventListener('click', fecharModalAjudaFn);

// Clicar no fundo escuro (fora da caixa) fecha
modalAjuda?.addEventListener('click', (e) => {
    if (e.target === modalAjuda) fecharModalAjudaFn();
});

// Esc fecha
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharModalAjudaFn();
});
