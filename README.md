# 🎵 NotaViva

**Sistema de gerenciamento de artistas e serviços**, desenvolvido para a disciplina de Banco de Dados do curso de Sistemas para Internet da UNICAP.

O NotaViva é um projeto acadêmico relacionado à **ODS 8 — Trabalho Decente e Crescimento Econômico**, com foco na divulgação de artistas independentes e dos serviços que oferecem.

## 🌐 Acesse a aplicação

**Site:** [https://notaviva-alpha.vercel.app/](https://notaviva-alpha.vercel.app/)

## ✨ Funcionalidades

- CRUD completo de **Artistas**: cadastrar, listar, pesquisar, editar e excluir.
- CRUD completo de **Serviços**: cadastrar, listar, pesquisar, editar e excluir.
- Seleção do artista responsável pelo serviço diretamente a partir do banco.
- Listagem de serviços com o **nome do artista**, utilizando o relacionamento entre tabelas.
- Mensagens de erro para restrições do banco, como campos obrigatórios, dados duplicados e chaves estrangeiras.

## 🛠️ Tecnologias

- HTML5 e CSS3
- JavaScript puro
- Supabase (PostgreSQL e biblioteca `supabase-js`)
- GitHub e Vercel

## 🗃️ Banco de dados

O CRUD utiliza as tabelas `artista` e `servico`, relacionadas por `servico.num_cadastro` (chave estrangeira para `artista.num_cadastro`). Um artista pode oferecer vários serviços, e cada serviço pertence a um artista.

## 📂 Estrutura principal

```text
NotaViva/
├── index.html     # Interface da aplicação
├── style.css      # Estilos visuais
├── supabase.js    # Configuração do cliente Supabase
└── script.js      # Funcionalidades do CRUD
```

## ▶️ Como executar

1. Clone ou baixe este repositório.
2. Configure no arquivo `supabase.js` a URL do projeto e a chave **pública** do Supabase.
3. Abra `index.html` com o Live Server do VS Code ou outro servidor local.
4. Utilize os formulários e as listagens para interagir com o banco.

> Projeto educacional com dados fictícios. Não utilize uma chave secreta ou `service_role` no navegador. O acesso aos dados depende das políticas RLS configuradas no Supabase.

## 👩‍💻 Equipe

- Tatiana Maria dos Santos Freitas
- Emerson Heytor Trajano de Souza

**UNICAP — Sistemas para Internet · 2026**
