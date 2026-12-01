// Cadastro automático de necessidades de demonstração
function inicializarNecessidades() {

    const chave = "necessidadesDemoV1";

    if (localStorage.getItem(chave) === "1") {
        return;
    }

    const entidades = obterEntidades();

    const entidade = entidades.find(function (e) {
        return e.status === "Aprovada";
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
            necessidades.push({
                id: Date.now() + index,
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

// Inicializa as necessidades antes de carregar os painéis
inicializarNecessidades();
