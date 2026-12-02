let artistaEditando = null;

//CRUD DE ARTISTAS

async function cadastrarArtista(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const telefone = document.getElementById("telefone").value;
    const biografia = document.getElementById("biografia").value;

    const mensagem = document.getElementById("mensagem");

    const dados = {
        nome: nome,
        email: email,
        telefone: telefone,
        biografia: biografia
    };

    let resultado;

    if (artistaEditando === null) {
        resultado = await db.from("artista").insert(dados);
    } else {
        resultado = await db.from("artista").update(dados).eq("num_cadastro", artistaEditando);
    }

    if (resultado.error) {
        if (resultado.error.code === "23505") {
            mensagem.textContent = "Este e-mail já está cadastrado!";
        } else if (resultado.error.code === "23502") {
            mensagem.textContent = "Preencha os campos obrigatórios!";
        } else {
            mensagem.textContent = "Erro: " + resultado.error.message;
        }
        return;
    }

    mensagem.textContent = artistaEditando === null
        ? "Artista cadastrado com sucesso!"
        : "Artista atualizado com sucesso!";

    cancelarEdicao();
    listarArtistas();
}


document.getElementById("form-artista").addEventListener("submit", cadastrarArtista);


function editarArtista(artista) {

    artistaEditando = artista.num_cadastro;

    document.getElementById("nome").value = artista.nome;
    document.getElementById("email").value = artista.email;
    document.getElementById("telefone").value = artista.telefone || "";
    document.getElementById("biografia").value = artista.biografia || "";

    document.getElementById("titulo-form").textContent = "Editar artista";
    document.getElementById("btn-salvar").textContent = "Salvar alterações";
    document.getElementById("btn-cancelar").hidden = false;

    window.scrollTo(0, 0);
}

function cancelarEdicao() {

    artistaEditando = null;

    document.getElementById("form-artista").reset();
    document.getElementById("titulo-form").textContent = "Cadastrar artista";
    document.getElementById("btn-salvar").textContent = "Cadastrar";
    document.getElementById("btn-cancelar").hidden = true;
}

document.getElementById("btn-cancelar").addEventListener("click", cancelarEdicao);


async function excluirArtista(artista) {

    const confirmar = confirm("Deseja realmente excluir o artista " + artista.nome + "?");

    if (!confirmar) {
        return;
    }

    const mensagem = document.getElementById("mensagem");

    const { error, count } = await db.from("artista").delete({ count: "exact" }).eq("num_cadastro", artista.num_cadastro);

    if (error) {
        if (error.code === "23503") {
            mensagem.textContent = "Não é possível excluir este artista porque ele possui registros vinculados.";
        } else {
            mensagem.textContent = "Erro ao excluir: " + error.message;
        }
        return;
    }

    if (count === 0) {
        mensagem.textContent = "O artista não foi excluído. Verifique as permissões.";
        return;
    }

    mensagem.textContent = "Artista excluído com sucesso!";

    listarArtistas();
}


async function listarArtistas() {

    const status = document.getElementById("status");
    const tabela = document.getElementById("lista-artistas");
    const pesquisa = document.getElementById("pesquisa-artista").value;

    let consulta = db.from("artista").select("*").order("nome", { ascending: true });

    if (pesquisa !== "") {
        consulta = consulta.ilike("nome", `%${pesquisa}%`);
    }

    const { data, error } = await consulta;

    if (error) {
        status.textContent = "Erro ao carregar artistas: " + error.message;
        return;
    }

    status.textContent = "Artistas encontrados: " + data.length;

    tabela.innerHTML = "";

    data.forEach(artista => {

        const linha = document.createElement("tr");

        [
            artista.nome,
            artista.email,
            artista.telefone,
            artista.pontos_totais
        ].forEach(valor => {

            const celula = document.createElement("td");
            celula.textContent = valor ?? "";
            linha.appendChild(celula);
        });

        // Botão Editar
        const colunaAcoes = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";

        botaoEditar.addEventListener("click", () => {
            editarArtista(artista);
        });

        colunaAcoes.appendChild(botaoEditar);


        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.addEventListener("click", () => {
            excluirArtista(artista);
        });

        colunaAcoes.appendChild(botaoExcluir);

        linha.appendChild(colunaAcoes);

        tabela.appendChild(linha);
    });
}
document.getElementById("pesquisa-artista").addEventListener("input", listarArtistas);
listarArtistas();


//CRUD DE SERVIÇOS

let servicoEditando = null;

async function carregarArtistas() {

    const select = document.getElementById("artista-servico");

    const { data, error } = await db.from("artista").select("num_cadastro, nome").order("nome");

    if (error) {
        document.getElementById("mensagem-servico").textContent = "Erro ao carregar artistas: " + error.message;
        return;
    }

    select.innerHTML = '<option value="">Selecione um artista</option>';

    data.forEach(artista => {
        const opcao = document.createElement("option");
        opcao.value = artista.num_cadastro;
        opcao.textContent = artista.nome;
        select.appendChild(opcao);
    });
}


async function listarServicos() {

    const tabela = document.getElementById("lista-servicos");
    const status = document.getElementById("status-servicos");
    const pesquisa = document.getElementById("pesquisa-servico").value;

    let consulta = db.from("servico").select("id_servico, num_cadastro, nome, descricao, categoria, preco, artista(nome)").order("nome");

    if (pesquisa !== "") {
        consulta = consulta.ilike("nome", `%${pesquisa}%`);
    }

    const { data, error } = await consulta;

    if (error) {
        status.textContent = "Erro ao listar serviços: " + error.message;
        return;
    }

    status.textContent = "Serviços encontrados: " + data.length;
    tabela.innerHTML = "";

    data.forEach(servico => {

        const linha = document.createElement("tr");

        const valores = [
            servico.nome,
            servico.artista?.nome || "Não encontrado",
            servico.categoria,
            Number(servico.preco).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })
        ];

        valores.forEach(valor => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        // Botões de ação
        const acoes = document.createElement("td");

        const editar = document.createElement("button");
        editar.textContent = "Editar";
        editar.addEventListener("click", () => {
            editarServico(servico);
        });

        const excluir = document.createElement("button");
        excluir.textContent = "Excluir";
        excluir.addEventListener("click", () => {
            excluirServico(servico);
        });

        acoes.appendChild(editar);
        acoes.appendChild(excluir);
        linha.appendChild(acoes);

        tabela.appendChild(linha);
    });
}


async function salvarServico(event) {

    event.preventDefault();

    const mensagem = document.getElementById("mensagem-servico");

    const dados = {
        nome: document.getElementById("nome-servico").value.trim(),
        num_cadastro: Number(document.getElementById("artista-servico").value),
        categoria: document.getElementById("categoria-servico").value.trim(),
        preco: Number(document.getElementById("preco-servico").value),
        descricao: document.getElementById("descricao-servico").value.trim()
    };

    let resultado;

    if (servicoEditando === null) {
        resultado = await db.from("servico").insert(dados);
    } else {
        resultado = await db.from("servico").update(dados).eq("id_servico", servicoEditando);
    }

    if (resultado.error) {
        const codigo = resultado.error.code;

        if (codigo === "23503") {
            mensagem.textContent = "O artista selecionado não existe!";
        } else if (codigo === "23502") {
            mensagem.textContent = "Preencha os campos obrigatórios!";
        } else if (codigo === "23505") {
            mensagem.textContent = "Registro duplicado!";
        } else if (codigo === "23514") {
            mensagem.textContent = "Verifique os valores informados!";
        } else {
            mensagem.textContent = "Erro: " + resultado.error.message;
        }
        return;
    }

    mensagem.textContent = servicoEditando === null
        ? "Serviço cadastrado com sucesso!"
        : "Serviço atualizado com sucesso!";

    cancelarEdicaoServico();
    listarServicos();
}


function editarServico(servico) {

    servicoEditando = servico.id_servico;

    document.getElementById("nome-servico").value = servico.nome;
    document.getElementById("artista-servico").value = servico.num_cadastro;
    document.getElementById("categoria-servico").value = servico.categoria;
    document.getElementById("preco-servico").value = servico.preco;
    document.getElementById("descricao-servico").value = servico.descricao || "";

    document.getElementById("titulo-form-servico").textContent = "Editar serviço";

    document.getElementById("btn-salvar-servico").textContent ="Salvar alterações";

    document.getElementById("btn-cancelar-servico").hidden = false;

    document.getElementById("secao-servicos").scrollIntoView();
}


function cancelarEdicaoServico() {

    servicoEditando = null;

    document.getElementById("form-servico").reset();

    document.getElementById("titulo-form-servico").textContent = "Cadastrar serviço";

    document.getElementById("btn-salvar-servico").textContent = "Cadastrar serviço";

    document.getElementById("btn-cancelar-servico").hidden = true;
}


async function excluirServico(servico) {

    const confirmar = confirm("Deseja excluir o serviço " + servico.nome + "?");

    if (!confirmar) return;

    const mensagem = document.getElementById("mensagem-servico");

    const { error, count } = await db.from("servico").delete({ count: "exact" }).eq("id_servico", servico.id_servico);

    if (error) {
        if (error.code === "23503") {
            mensagem.textContent = "Não é possível excluir: existem contratações vinculadas.";
        } else {
            mensagem.textContent = "Erro: " + error.message;
        }
        return;
    }

    if (count === 0) {
        mensagem.textContent = "Serviço não excluído. Verifique as permissões.";
        return;
    }

    mensagem.textContent = "Serviço excluído com sucesso!";
    listarServicos();
}


document.getElementById("form-servico").addEventListener("submit", salvarServico);
document.getElementById("btn-cancelar-servico").addEventListener("click", cancelarEdicaoServico);
document.getElementById("pesquisa-servico").addEventListener("input", listarServicos);


carregarArtistas();
listarServicos();
