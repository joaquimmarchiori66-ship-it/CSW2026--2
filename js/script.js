function ler(chave) {
    return JSON.parse(localStorage.getItem(chave) || "[]");
}

function gravar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
}

function obterEntidades() {
    let lista = ler("entities");

    if (lista.length === 0) {
        lista = [
            { id: 1, nome: "Associação Esperança", status: "Aprovada" },
            { id: 2, nome: "Lar Vicentino", status: "Pendente" }
        ];

        gravar("entities", lista);
    }

    return lista;
}

function obterCategorias() {
    if (localStorage.getItem("categorias") === null) {
        gravar("categorias", [
            "Alimentos",
            "Roupas",
            "Calçados",
            "Higiene",
            "Cobertores",
            "Material escolar"
        ].map(function (nome, i) {
            return { id: i + 1, nome: nome };
        }));
    }

    return ler("categorias");
}

// CADASTRO AUTOMÁTICO DE NECESSIDADES

function inicializarNecessidades() {
    const chave = "necessidadesDemoV1";

    if (localStorage.getItem(chave) === "1") {
        return;
    }

    const entidades = obterEntidades();

    const entidade = entidades.find(function (e) {
        return e.id === 1 && e.status === "Aprovada";
    });

    if (!entidade) return;

    const necessidades = ler("needs");

    const exemplos = [
        {
            title: "Cestas básicas",
            categoria: "Alimentos",
            qty: 50,
            prioridade: "Alta"
        },
        {
            title: "Leite em pó",
            categoria: "Alimentos",
            qty: 30,
            prioridade: "Alta"
        },
        {
            title: "Arroz e feijão",
            categoria: "Alimentos",
            qty: 100,
            prioridade: "Alta"
        },
        {
            title: "Roupas infantis",
            categoria: "Roupas",
            qty: 40,
            prioridade: "Média"
        },
        {
            title: "Agasalhos",
            categoria: "Roupas",
            qty: 60,
            prioridade: "Média"
        },
        {
            title: "Tênis e sapatos",
            categoria: "Calçados",
            qty: 25,
            prioridade: "Média"
        },
        {
            title: "Kits de higiene pessoal",
            categoria: "Higiene",
            qty: 50,
            prioridade: "Alta"
        },
        {
            title: "Fraldas descartáveis",
            categoria: "Higiene",
            qty: 80,
            prioridade: "Alta"
        },
        {
            title: "Cobertores",
            categoria: "Cobertores",
            qty: 40,
            prioridade: "Alta"
        },
        {
            title: "Mochilas escolares",
            categoria: "Material escolar",
            qty: 25,
            prioridade: "Média"
        },
        {
            title: "Cadernos e lápis",
            categoria: "Material escolar",
            qty: 60,
            prioridade: "Média"
        }
    ];

    exemplos.forEach(function (item, index) {
        const existe = necessidades.some(function (n) {
            return n.title === item.title &&
                   n.entidadeId === entidade.id;
        });

        if (!existe) {
            let id = Date.now() + index;

            while (necessidades.some(function (n) {
                return n.id === id;
            })) {
                id++;
            }

            necessidades.push({
                id: id,
                entidadeId: entidade.id,
                entidade: entidade.nome,
                title: item.title,
                categoria: item.categoria,
                qty: item.qty,
                prioridade: item.prioridade,
                prazo: ""
            });
        }
    });

    gravar("needs", necessidades);
    localStorage.setItem(chave, "1");
}

function lerPerfis() {
    return JSON.parse(localStorage.getItem("perfis") || "{}");
}

function formatarData(iso) {
    return iso.split("-").reverse().join("/");
}

function mostrarAba(nome) {
    document.querySelectorAll(".tab-content").forEach(function (aba) {
        aba.classList.add("tab-hidden");
    });

    document.getElementById("tab-" + nome).classList.remove("tab-hidden");
}

function preencherSelect(id, opcoes) {
    const select = document.getElementById(id);

    if (!select) return;

    const valor = select.value;

    select.innerHTML = "";

    opcoes.forEach(function (o) {
        const opcao = document.createElement("option");

        opcao.value = o.valor;
        opcao.textContent = o.rotulo;

        select.appendChild(opcao);
    });

    if (opcoes.some(function (o) {
        return String(o.valor) === valor;
    })) {
        select.value = valor;
    }
}

function entidadeAtual() {
    const id = Number(sessionStorage.getItem("entidadeAtual"));
    const lista = obterEntidades();

    return lista.find(function (e) {
        return e.id === id;
    }) || lista[0];
}

function criarElemento(tag, classe, texto) {
    const el = document.createElement(tag);

    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;

    return el;
}

function criarBotao(classe, texto, acao) {
    const b = criarElemento("button", classe, texto);

    b.type = "button";
    b.addEventListener("click", acao);

    return b;
}

function criarSelo(status) {
    const classes = {
        Aprovada: "approved",
        Rejeitada: "danger",
        Pendente: "pending"
    };

    return criarElemento(
        "span",
        "badge " + (classes[status] || "pending"),
        status
    );
}

function criarCard(titulo, linhas, rotuloBotao, acao) {
    const card = criarElemento("article", "card");

    card.appendChild(criarElemento("h4", "", titulo));

    linhas.forEach(function (texto) {
        card.appendChild(criarElemento("p", "", texto));
    });

    if (rotuloBotao) {
        card.appendChild(
            criarBotao("btn-primary mt-2", rotuloBotao, acao)
        );
    }

    return card;
}

function criarCelula(conteudo) {
    const td = document.createElement("td");

    if (typeof conteudo === "object") {
        td.appendChild(conteudo);
    } else {
        td.textContent = conteudo;
    }

    return td;
}

function criarLinha(celulas) {
    const tr = document.createElement("tr");

    celulas.forEach(function (c) {
        tr.appendChild(criarCelula(c));
    });

    return tr;
}

function criarAcoes(botoes) {
    const div = criarElemento("div", "acoes");

    botoes.forEach(function (b) {
        div.appendChild(b);
    });

    return div;
}

function preencherCards(idContainer, itens, mensagemVazia, montar) {
    const container = document.getElementById(idContainer);

    if (!container) return;

    container.innerHTML = "";

    if (itens.length === 0) {
        container.appendChild(
            criarElemento("p", "", mensagemVazia)
        );

        return;
    }

    itens.forEach(function (item) {
        container.appendChild(montar(item));
    });
}

function preencherTabela(idCorpo, itens, colunas, mensagemVazia, montar) {
    const corpo = document.getElementById(idCorpo);

    if (!corpo) return;

    corpo.innerHTML = "";

    if (itens.length === 0) {
        const tr = document.createElement("tr");
        const td = criarElemento("td", "", mensagemVazia);

        td.colSpan = colunas;

        tr.appendChild(td);
        corpo.appendChild(tr);

        return;
    }

    itens.forEach(function (item) {
        corpo.appendChild(montar(item));
    });
}

// PAINEL DO DOADOR

function renderDoadorBusca(filtro) {
    const termo = filtro.toLowerCase();

    const lista = necessidadesDisponiveis().filter(function (n) {
        return n.title.toLowerCase().includes(termo) ||
               n.entidade.toLowerCase().includes(termo) ||
               (n.categoria || "").toLowerCase().includes(termo);
    });

    preencherCards(
        "needsList",
        lista,
        "Nenhuma necessidade encontrada.",
        function (n) {
            const prazo = n.prazo
                ? " - até " + formatarData(n.prazo)
                : "";

            return criarCard(n.title, [
                "Entidade: " + n.entidade,
                "Categoria: " + (n.categoria || "Geral"),
                "Quantidade necessária: " + n.qty,
                "Prioridade: " + (n.prioridade || "Média") + prazo
            ], "Doar este item", function () {
                abrirNovaDoacao(n.id);
            });
        }
    );
}

function necessidadesDisponiveis() {
    const aprovadas = obterEntidades()
        .filter(function (e) {
            return e.status === "Aprovada";
        })
        .map(function (e) {
            return e.id;
        });

    return ler("needs").filter(function (n) {
        return aprovadas.includes(n.entidadeId);
    });
}

function renderNovaDoacaoSelect() {
    const necessidades = necessidadesDisponiveis();

    const opcoes = [
        {
            valor: "",
            rotulo: necessidades.length
                ? "Selecione uma necessidade"
                : "Nenhuma necessidade disponível"
        }
    ];

    necessidades.forEach(function (n) {
        opcoes.push({
            valor: n.id,
            rotulo: n.title + " - " + n.entidade
        });
    });

    preencherSelect("doNeed", opcoes);
}

function abrirNovaDoacao(id) {
    renderNovaDoacaoSelect();

    document.getElementById("doNeed").value = id;

    mostrarAba("novaDoacao");

    document.getElementById("doQtd").focus();
}

function renderMinhasDoacoes() {
    preencherCards(
        "myDonationsList",
        ler("minhasDoacoes"),
        "Você ainda não registrou doações.",
        function (d) {
            return criarCard("Item: " + d.item, [
                "Entidade de destino: " + d.entidade,
                "Quantidade: " + (d.qtd || "-"),
                "Entrega: " + (d.forma || "-") +
                    (d.data ? " em " + formatarData(d.data) : ""),
                "Status: " + d.status
            ]);
        }
    );
}

function renderHistoricoDoacoes() {
    preencherCards(
        "historyList",
        ler("historicoDoacoes"),
        "Nenhuma doação concluída ainda.",
        function (h) {
            return criarCard("Concluída: " + h.item, [
                "Entidade de destino: " + h.entidade,
                "Entrega confirmada pela entidade."
            ]);
        }
    );
}

function renderDoadorCampanhasEntidades() {
    const lista = ler("entCamps").filter(function (c) {
        return c.status === "Aprovada";
    });

    preencherCards(
        "campaignsEntListDoador",
        lista,
        "Nenhuma campanha de entidade aprovada no momento.",
        function (c) {
            return criarCard(c.title, [
                "Entidade: " + c.entidade,
                (c.tipo || "Arrecadação") +
                    (c.fim ? " - até " + formatarData(c.fim) : ""),
                c.desc
            ]);
        }
    );
}

function renderCampanhasDefesaCivil(idContainer, mensagemVazia) {
    preencherCards(
        idContainer,
        ler("campaignsDC"),
        mensagemVazia,
        function (c) {
            return criarCard(c.title, [
                (c.tipo || "Emergência") +
                    " - nível " + (c.nivel || "Alerta"),
                "Região: " + c.regiao,
                c.desc
            ]);
        }
    );
}

// PAINEL DA ENTIDADE

function renderEntidadeSelect() {
    const select = document.getElementById("entidadeSelect");

    if (!select) return;

    const atual = entidadeAtual();

    select.innerHTML = "";

    obterEntidades().forEach(function (e) {
        const opcao = criarElemento(
            "option",
            "",
            e.nome + " (" + e.status + ")"
        );

        opcao.value = e.id;
        opcao.selected = e.id === atual.id;

        select.appendChild(opcao);
    });
}

function entidadeAprovada() {
    return entidadeAtual().status === "Aprovada";
}

function renderAviso() {
    const aviso = document.getElementById("entidadeAviso");

    if (!aviso) return;

    const e = entidadeAtual();

    aviso.textContent = e.status === "Aprovada"
        ? ""
        : "A entidade " + e.nome +
          " está " + e.status.toLowerCase() +
          ". Só entidades aprovadas pelo administrador podem divulgar necessidades e campanhas.";
}

function renderCategoriasSelect() {
    preencherSelect(
        "itemCategoria",
        obterCategorias().map(function (c) {
            return {
                valor: c.nome,
                rotulo: c.nome
            };
        })
    );
}

function renderPerfilEntidade() {
    const e = entidadeAtual();

    document.getElementById("entTelefone").value = e.telefone || "";
    document.getElementById("entEndereco").value = e.endereco || "";
    document.getElementById("entCidade").value = e.cidade || "";
    document.getElementById("entDescricao").value = e.descricao || "";
}

// CRUD - LISTAR NECESSIDADES

function loadNeeds() {
    const e = entidadeAtual();

    const lista = ler("needs").filter(function (n) {
        return n.entidadeId === e.id;
    });

    preencherTabela(
        "needsTableBody",
        lista,
        6,
        "Nenhuma necessidade cadastrada para esta entidade.",
        function (n) {
            return criarLinha([
                n.title,
                n.categoria || "Geral",
                n.qty,
                n.prioridade || "Média",
                n.prazo ? formatarData(n.prazo) : "-",
                criarAcoes([
                    criarBotao("btn-success", "Editar", function () {
                        editNeed(n.id);
                    }),
                    criarBotao("btn-danger", "Excluir", function () {
                        deleteNeed(n.id);
                    })
                ])
            ]);
        }
    );
}

// CRUD - EDITAR NECESSIDADES

function editNeed(id) {
    const item = ler("needs").find(function (n) {
        return n.id === id &&
               n.entidadeId === entidadeAtual().id;
    });

    if (!item) return;

    document.getElementById("needId").value = item.id;
    document.getElementById("itemTitle").value = item.title;
    document.getElementById("itemQty").value = item.qty;
    document.getElementById("itemCategoria").value = item.categoria || "";
    document.getElementById("itemPrioridade").value = item.prioridade || "Média";
    document.getElementById("itemPrazo").value = item.prazo || "";

    document.getElementById("itemTitle").focus();
}

// CRUD - EXCLUIR NECESSIDADES

function deleteNeed(id) {
    if (!window.confirm("Excluir esta necessidade?")) return;

    const entidade = entidadeAtual();

    gravar("needs", ler("needs").filter(function (n) {
        return !(n.id === id && n.entidadeId === entidade.id);
    }));

    loadNeeds();
}

function loadEntCampaigns() {
    const e = entidadeAtual();

    const lista = ler("entCamps").filter(function (c) {
        return c.entidadeId === e.id;
    });

    preencherCards(
        "entCampList",
        lista,
        "Nenhuma campanha enviada por esta entidade.",
        function (c) {
            const card = criarCard(c.title, [
                (c.tipo || "Arrecadação") +
                    (c.fim ? " - até " + formatarData(c.fim) : ""),
                c.desc
            ]);

            card.appendChild(criarSelo(c.status));

            return card;
        }
    );
}

function renderRecebimentoEntidade() {
    const e = entidadeAtual();

    const lista = ler("minhasDoacoes").filter(function (d) {
        return d.entidadeId === e.id;
    });

    preencherCards(
        "recebimentoList",
        lista,
        "Nenhuma doação aguardando confirmação.",
        function (d) {
            return criarCard("Item: " + d.item, [
                "Quantidade: " + (d.qtd || "-"),
                "Entrega: " + (d.forma || "-") +
                    (d.data ? " em " + formatarData(d.data) : ""),
                "Status: " + d.status
            ], "Confirmar recebimento", function () {
                confirmarRecebimento(d.id);
            });
        }
    );
}

function confirmarRecebimento(id) {
    const pendentes = ler("minhasDoacoes");

    const doacao = pendentes.find(function (d) {
        return d.id === id &&
               d.entidadeId === entidadeAtual().id;
    });

    if (!doacao) return;

    doacao.status = "Entregue";

    const historico = ler("historicoDoacoes");

    historico.push(doacao);

    gravar("historicoDoacoes", historico);

    gravar("minhasDoacoes", pendentes.filter(function (d) {
        return d.id !== id;
    }));

    renderRecebimentoEntidade();
}

function renderPainelEntidade() {
    renderEntidadeSelect();
    renderCategoriasSelect();
    renderPerfilEntidade();
    renderAviso();
    loadNeeds();
    loadEntCampaigns();
    renderRecebimentoEntidade();
}

// PAINEL ADMINISTRADOR

function alterarStatusEntidade(id, status) {
    const lista = obterEntidades();

    const entidade = lista.find(function (e) {
        return e.id === id;
    });

    if (!entidade) return;

    entidade.status = status;

    gravar("entities", lista);

    inicializarNecessidades();

    renderAdminEntidades();
}

function renderAdminEntidades() {
    preencherTabela(
        "adminEntidadesBody",
        obterEntidades(),
        3,
        "Nenhuma entidade cadastrada.",
        function (e) {
            return criarLinha([
                e.nome,
                criarSelo(e.status),
                criarAcoes([
                    criarBotao("btn-success", "Aprovar", function () {
                        alterarStatusEntidade(e.id, "Aprovada");
                    }),
                    criarBotao("btn-danger", "Rejeitar", function () {
                        alterarStatusEntidade(e.id, "Rejeitada");
                    })
                ])
            ]);
        }
    );
}

function alterarStatusCampanha(id, status) {
    const lista = ler("entCamps");

    const campanha = lista.find(function (c) {
        return c.id === id;
    });

    if (!campanha) return;

    campanha.status = status;

    gravar("entCamps", lista);

    renderAdminCampanhas();
}

function renderAdminCampanhas() {
    preencherTabela(
        "adminCampanhasBody",
        ler("entCamps"),
        4,
        "Nenhuma campanha enviada para moderação.",
        function (c) {
            return criarLinha([
                c.title,
                c.entidade,
                criarSelo(c.status),
                criarAcoes([
                    criarBotao("btn-success", "Aprovar", function () {
                        alterarStatusCampanha(c.id, "Aprovada");
                    }),
                    criarBotao("btn-danger", "Rejeitar", function () {
                        alterarStatusCampanha(c.id, "Rejeitada");
                    })
                ])
            ]);
        }
    );
}

function renderAdminCategorias() {
    preencherTabela(
        "adminCategoriasBody",
        obterCategorias(),
        2,
        "Nenhuma categoria cadastrada.",
        function (c) {
            return criarLinha([
                c.nome,
                criarAcoes([
                    criarBotao("btn-success", "Editar", function () {
                        document.getElementById("catId").value = c.id;
                        document.getElementById("catNome").value = c.nome;
                        document.getElementById("catNome").focus();
                    }),
                    criarBotao("btn-danger", "Excluir", function () {
                        if (!window.confirm("Excluir esta categoria?")) {
                            return;
                        }

                        gravar("categorias", obterCategorias().filter(function (x) {
                            return x.id !== c.id;
                        }));

                        renderAdminCategorias();
                    })
                ])
            ]);
        }
    );
}

function atualizarRelatoriosAdmin() {
    const pendentes = ler("minhasDoacoes").length;
    const concluidas = ler("historicoDoacoes").length;

    document.getElementById("relEntidades").textContent =
        obterEntidades().filter(function (e) {
            return e.status === "Aprovada";
        }).length;

    document.getElementById("totalNecessidadesRelatorio").textContent =
        ler("needs").length;

    document.getElementById("totalDoacoesRelatorio").textContent =
        pendentes + concluidas;

    document.getElementById("relConcluidas").textContent =
        concluidas;
}

// PAINEL DEFESA CIVIL

function renderPainelRegional() {
    preencherTabela(
        "regionalTableBody",
        ler("campaignsDC"),
        4,
        "Nenhuma região em alerta.",
        function (c) {
            const nivel = c.nivel || "Alerta";

            return criarLinha([
                c.regiao,
                c.tipo || "Emergência",
                c.title,
                criarElemento(
                    "span",
                    "badge " + (nivel === "Atenção" ? "pending" : "danger"),
                    nivel
                )
            ]);
        }
    );
}

function renderEstatisticasDefesaCivil() {
    document.getElementById("statCampanhasAtivas").textContent =
        ler("campaignsDC").length;

    document.getElementById("statDoacoesConcluidas").textContent =
        ler("historicoDoacoes").length;
}

// INICIALIZAÇÃO DO SISTEMA

document.addEventListener("DOMContentLoaded", function () {

    // Cadastra as necessidades de demonstração
    inicializarNecessidades();

    const paginasProtegidas = [
        "doador",
        "entidade",
        "defesacivil",
        "admin"
    ];

    const pagina = window.location.pathname
        .split("/")
        .pop()
        .replace(".html", "");

    const usuario = sessionStorage.getItem("usuarioLogado");

    if (paginasProtegidas.includes(pagina) && usuario !== pagina) {
        window.location.href = "index.html";
        return;
    }

    // CONTAS DE DEMONSTRAÇÃO

    const contas = {
        doador: "doa#2026",
        entidade: "ent!2026",
        defesacivil: "dc$-2026",
        admin: "adm@2026"
    };

    // LOGIN

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const user = document.getElementById("username").value.trim();
            const pass = document.getElementById("password").value.trim();

            const registrada = ler("usuarios").find(function (u) {
                return u.usuario === user && u.senha === pass;
            });

            if (contas[user] !== undefined && contas[user] === pass) {
                sessionStorage.setItem("usuarioLogado", user);
                sessionStorage.setItem("usuarioId", user);
                sessionStorage.removeItem("entidadeFixa");

                window.location.href = user + ".html";

            } else if (registrada) {
                sessionStorage.setItem("usuarioLogado", registrada.perfil);
                sessionStorage.setItem("usuarioId", registrada.usuario);

                if (registrada.perfil === "entidade") {
                    sessionStorage.setItem("entidadeAtual", registrada.entidadeId);
                    sessionStorage.setItem("entidadeFixa", "1");
                } else {
                    sessionStorage.removeItem("entidadeFixa");
                }

                window.location.href = registrada.perfil + ".html";

            } else {
                document.getElementById("loginError").textContent =
                    "Usuário ou senha inválidos.";
            }
        });
    }

    // CADASTRO DE USUÁRIOS

    const cadastroForm = document.getElementById("cadastroForm");

    if (cadastroForm) {
        const perfilSelect = document.getElementById("cadPerfil");
        const grupoEntidade = document.getElementById("grupoEntidade");
        const campoEntidade = document.getElementById("cadEntidade");
        const mensagem = document.getElementById("cadastroMsg");

        perfilSelect.addEventListener("change", function () {
            const ehEntidade = perfilSelect.value === "entidade";

            grupoEntidade.classList.toggle("tab-hidden", !ehEntidade);
            campoEntidade.required = ehEntidade;
        });

        cadastroForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const nome = document.getElementById("cadNome").value.trim();
            const perfil = perfilSelect.value;
            const usuarioNovo = document.getElementById("cadUsuario").value.trim();
            const senha = document.getElementById("cadSenha").value;
            const confirmar = document.getElementById("cadConfirmar").value;
            const usuarios = ler("usuarios");

            mensagem.className = "error-msg";

            if (senha !== confirmar) {
                mensagem.textContent =
                    "As senhas não são iguais. Digite a mesma senha nos dois campos.";

                return;
            }

            if (contas[usuarioNovo] !== undefined ||
                usuarios.some(function (u) {
                    return u.usuario === usuarioNovo;
                })) {

                mensagem.textContent =
                    "Este usuário já existe. Escolha outro nome de usuário.";

                return;
            }

            const conta = {
                nome: nome,
                usuario: usuarioNovo,
                senha: senha,
                perfil: perfil
            };

            let texto =
                "Conta criada! Entre com seu usuário e senha no formulário de acesso.";

            if (perfil === "entidade") {
                const entidades = obterEntidades();

                const entidade = {
                    id: Date.now(),
                    nome: campoEntidade.value.trim(),
                    status: "Pendente"
                };

                entidades.push(entidade);

                gravar("entities", entidades);

                conta.entidadeId = entidade.id;

                texto +=
                    " A entidade ficará pendente até a aprovação do administrador.";
            }

            usuarios.push(conta);

            gravar("usuarios", usuarios);

            cadastroForm.reset();

            grupoEntidade.classList.add("tab-hidden");

            campoEntidade.required = false;

            mensagem.className = "sucesso-msg";
            mensagem.textContent = texto;
        });
    }

    // LOGOUT

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();

            sessionStorage.removeItem("usuarioLogado");
            sessionStorage.removeItem("usuarioId");
            sessionStorage.removeItem("entidadeFixa");

            window.location.href = "index.html";
        });
    }

    // NAVEGAÇÃO ENTRE ABAS

    document.querySelectorAll(".tab-link").forEach(function (link) {
        link.addEventListener("click", function (e) {
            e.preventDefault();

            mostrarAba(link.dataset.tab);

            if (link.dataset.tab === "novaDoacao") {
                renderNovaDoacaoSelect();
            }
        });
    });

    // FUNCIONALIDADES DO DOADOR

    if (document.getElementById("needsList")) {

        renderDoadorBusca("");
        renderDoadorCampanhasEntidades();

        renderCampanhasDefesaCivil(
            "campaignsListDoador",
            "Nenhuma campanha da Defesa Civil no momento."
        );

        renderMinhasDoacoes();
        renderHistoricoDoacoes();
        renderNovaDoacaoSelect();

        const campoData = document.getElementById("doData");

        const hoje = new Date();

        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");

        campoData.min = ano + "-" + mes + "-" + dia;

        // REGISTRAR NOVA DOAÇÃO

        document.getElementById("doacaoForm").addEventListener("submit", function (e) {
            e.preventDefault();

            const mensagem = document.getElementById("doacaoMsg");

            const need = necessidadesDisponiveis().find(function (n) {
                return n.id === Number(
                    document.getElementById("doNeed").value
                );
            });

            if (!need) {
                mensagem.textContent =
                    "Selecione uma necessidade disponível.";

                return;
            }

            const quantidade = Number(
                document.getElementById("doQtd").value
            );

            if (!Number.isInteger(quantidade) || quantidade <= 0) {
                mensagem.textContent =
                    "Informe uma quantidade inteira maior que zero.";

                return;
            }

            if (!campoData.value || campoData.value < campoData.min) {
                mensagem.textContent =
                    "Informe uma data válida para a entrega.";

                return;
            }

            mensagem.textContent = "";

            const doacoes = ler("minhasDoacoes");

            doacoes.push({
                id: Date.now(),
                entidadeId: need.entidadeId,
                entidade: need.entidade,
                item: need.title,
                qtd: quantidade,
                forma: document.getElementById("doForma").value,
                data: campoData.value,
                obs: document.getElementById("doObs").value.trim(),
                status: "Pendente de entrega"
            });

            gravar("minhasDoacoes", doacoes);

            this.reset();

            renderNovaDoacaoSelect();
            renderMinhasDoacoes();

            mostrarAba("minhasDoacoes");
        });

        // PERFIL DO DOADOR

        const chaveUsuario =
            sessionStorage.getItem("usuarioId") || "doador";

        const perfilSalvo = lerPerfis()[chaveUsuario] || {};

        document.getElementById("pdTelefone").value =
            perfilSalvo.telefone || "";

        document.getElementById("pdCidade").value =
            perfilSalvo.cidade || "";

        document.getElementById("pdBairro").value =
            perfilSalvo.bairro || "";

        document.getElementById("perfilDoadorForm").addEventListener("submit", function (e) {
            e.preventDefault();

            const perfis = lerPerfis();

            perfis[chaveUsuario] = {
                telefone: document.getElementById("pdTelefone").value.trim(),
                cidade: document.getElementById("pdCidade").value.trim(),
                bairro: document.getElementById("pdBairro").value.trim()
            };

            localStorage.setItem("perfis", JSON.stringify(perfis));

            document.getElementById("perfilDoadorMsg").textContent =
                "Dados salvos com sucesso.";
        });

        document.getElementById("searchInput").addEventListener("input", function () {
            renderDoadorBusca(this.value);
        });
    }

    // FUNCIONALIDADES DA ENTIDADE

    if (document.getElementById("entidadeSelect")) {

        if (sessionStorage.getItem("entidadeFixa")) {
            document.getElementById("grupoEntidadeSelect")
                .classList.add("tab-hidden");

            document.getElementById("novaEntidadeSecao")
                .classList.add("tab-hidden");
        }

        renderPainelEntidade();

        document.getElementById("entidadeSelect").addEventListener("change", function () {
            sessionStorage.setItem("entidadeAtual", this.value);

            document.getElementById("needForm").reset();
            document.getElementById("needId").value = "";

            renderPainelEntidade();
        });

        // CADASTRAR NOVA ENTIDADE

        document.getElementById("novaEntidadeForm").addEventListener("submit", function (e) {
            e.preventDefault();

            const nome = document.getElementById("novaEntidadeNome").value.trim();

            const lista = obterEntidades();

            const nova = {
                id: Date.now(),
                nome: nome,
                status: "Pendente"
            };

            lista.push(nova);

            gravar("entities", lista);

            sessionStorage.setItem("entidadeAtual", nova.id);

            this.reset();

            renderPainelEntidade();
        });

        // CRUD - CRIAR E ATUALIZAR NECESSIDADES

        document.getElementById("needForm").addEventListener("submit", function (e) {
            e.preventDefault();

            if (!entidadeAprovada()) {
                renderAviso();
                return;
            }

            const entidade = entidadeAtual();

            const id = Number(
                document.getElementById("needId").value
            );

            const dados = {
                title: document.getElementById("itemTitle").value.trim(),
                qty: Number(document.getElementById("itemQty").value),
                categoria: document.getElementById("itemCategoria").value,
                prioridade: document.getElementById("itemPrioridade").value,
                prazo: document.getElementById("itemPrazo").value
            };

            if (!dados.title ||
                !Number.isInteger(dados.qty) ||
                dados.qty <= 0) {

                alert("Informe uma necessidade e uma quantidade inteira válida.");

                return;
            }

            const lista = ler("needs");

            if (id) {
                const item = lista.find(function (n) {
                    return n.id === id &&
                           n.entidadeId === entidade.id;
                });

                if (!item) {
                    alert("Necessidade não encontrada.");
                    return;
                }

                Object.assign(item, dados);

            } else {
                let novoId = Date.now();

                while (lista.some(function (n) {
                    return n.id === novoId;
                })) {
                    novoId++;
                }

                lista.push(Object.assign({
                    id: novoId,
                    entidadeId: entidade.id,
                    entidade: entidade.nome
                }, dados));
            }

            gravar("needs", lista);

            this.reset();

            document.getElementById("needId").value = "";

            loadNeeds();
        });

        // PERFIL DA ENTIDADE

        document.getElementById("entidadePerfilForm").addEventListener("submit", function (e) {
            e.preventDefault();

            const lista = obterEntidades();

            const atual = lista.find(function (x) {
                return x.id === entidadeAtual().id;
            });

            atual.telefone =
                document.getElementById("entTelefone").value.trim();

            atual.endereco =
                document.getElementById("entEndereco").value.trim();

            atual.cidade =
                document.getElementById("entCidade").value.trim();

            atual.descricao =
                document.getElementById("entDescricao").value.trim();

            gravar("entities", lista);

            document.getElementById("perfilEntidadeMsg").textContent =
                "Dados salvos com sucesso.";
        });

        // CAMPANHAS DA ENTIDADE

        document.getElementById("entCampaignForm").addEventListener("submit", function (e) {
            e.preventDefault();

            if (!entidadeAprovada()) {
                renderAviso();
                return;
            }

            const entidade = entidadeAtual();
            const lista = ler("entCamps");

            lista.push({
                id: Date.now(),
                entidadeId: entidade.id,
                entidade: entidade.nome,
                title: document.getElementById("entCampTitle").value.trim(),
                tipo: document.getElementById("entCampTipo").value,
                fim: document.getElementById("entCampFim").value,
                desc: document.getElementById("entCampDesc").value.trim(),
                status: "Pendente"
            });

            gravar("entCamps", lista);

            this.reset();

            loadEntCampaigns();
        });
    }

    // FUNCIONALIDADES DA DEFESA CIVIL

    if (document.getElementById("campaignForm")) {

        renderCampanhasDefesaCivil(
            "campaignsList",
            "Nenhuma campanha emergencial publicada."
        );

        renderPainelRegional();
        renderEstatisticasDefesaCivil();

        document.getElementById("campaignForm").addEventListener("submit", function (e) {
            e.preventDefault();

            const lista = ler("campaignsDC");

            lista.push({
                id: Date.now(),
                title: document.getElementById("campTitle").value.trim(),
                regiao: document.getElementById("campRegiao").value.trim(),
                tipo: document.getElementById("campTipo").value,
                nivel: document.getElementById("campNivel").value,
                desc: document.getElementById("campDesc").value.trim()
            });

            gravar("campaignsDC", lista);

            this.reset();

            renderCampanhasDefesaCivil(
                "campaignsList",
                "Nenhuma campanha emergencial publicada."
            );

            renderPainelRegional();
            renderEstatisticasDefesaCivil();
        });
    }

    // FUNCIONALIDADES DO ADMINISTRADOR

    if (document.getElementById("adminEntidadesBody")) {

        renderAdminEntidades();
        renderAdminCampanhas();
        renderAdminCategorias();
        atualizarRelatoriosAdmin();

        document.getElementById("categoriaForm").addEventListener("submit", function (e) {
            e.preventDefault();

            const id = Number(
                document.getElementById("catId").value
            );

            const nome =
                document.getElementById("catNome").value.trim();

            const lista = obterCategorias();

            if (!nome) {
                alert("Informe o nome da categoria.");
                return;
            }

            if (id) {
                const categoria = lista.find(function (c) {
                    return c.id === id;
                });

                if (!categoria) return;

                categoria.nome = nome;

            } else {
                lista.push({
                    id: Date.now(),
                    nome: nome
                });
            }

            gravar("categorias", lista);

            this.reset();

            document.getElementById("catId").value = "";

            renderAdminCategorias();
        });

        document.querySelectorAll(".tab-link").forEach(function (link) {
            link.addEventListener("click", function () {
                renderAdminEntidades();
                renderAdminCampanhas();
                renderAdminCategorias();
                atualizarRelatoriosAdmin();
            });
        });
    }
});
