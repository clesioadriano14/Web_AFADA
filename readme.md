# AFADA – Animais para adoção

Aplicação web da **AFADA – Associação Família Amiga dos Animais** (São João Evangelista, MG), desenvolvida como atividade final de Desenvolvimento Web. O sistema permite cadastrar, consultar, alterar, excluir e filtrar os animais da associação.

## Tecnologias

- **Interface:** HTML5, CSS3 e JavaScript
- **Firebase (cliente):** Authentication (login com Google) e Firestore (mural de avisos), usados diretamente pelo JavaScript
- **Servidor:** PHP
- **Segundo banco:** MySQL, acessado exclusivamente pelo PHP via PDO
- **Comunicação:** AJAX com `fetch()`

## Arquitetura

```
Navegador (HTML/CSS/JS)
   │
   ├── Firebase SDK ───────────────► Firebase (Authentication e Firestore)
   │
   └── fetch() (AJAX) ─► PHP (api/) ─► PDO ─► MySQL
```

O JavaScript fala com o Firebase diretamente, sem passar pelo PHP. Para os dados relacionais, o JavaScript chama o PHP por AJAX, o PHP executa as consultas com PDO e devolve o resultado em JSON, que a interface exibe sem recarregar a página.

### Controle de acesso

1. O usuário entra com a conta Google (Firebase Authentication).
2. Em cada operação de escrita sobre os animais, o JavaScript envia o token do usuário ao PHP.
3. O PHP valida o token junto ao Google e confere se o e-mail está na tabela `administradores` do MySQL. Se não estiver, responde 403.
4. No mural de avisos, as regras de segurança do Firestore (`firestore.rules`) permitem escrita apenas para os e-mails dos administradores.

Qualquer visitante pode ver a lista de animais e o mural, mas só administradores cadastram, editam e excluem.

## Divisão dos bancos de dados

| Banco | O que armazena | Por quê |
|---|---|---|
| **Firebase** | Autenticação dos usuários (Authentication) e mural de avisos (Firestore) | Login pronto e dados leves, publicados e lidos em tempo real direto do cliente |
| **MySQL** | Animais, adotantes e adoções | Dados estruturados e relacionados, que pedem tabelas, chaves estrangeiras e consultas com filtros |

### Estrutura do MySQL

- `animais`: nome, espécie, porte, sexo, descrição, foto, status
- `adotantes`: nome, e-mail (único), telefone, cidade
- `adocoes`: liga um animal a um adotante, com a data (chaves estrangeiras para as duas tabelas)
- `administradores`: e-mails autorizados a alterar os dados

O script de criação está em `database/afada.sql`.

## Requisitos funcionais

- Cadastro de animais
- Consulta da lista de animais
- Alteração e exclusão de animais
- Foto do animal, enviada pelo PHP e guardada na pasta `uploads/`
- Pesquisa por nome e filtros por espécie, porte e status
- Autenticação de usuário com conta Google (Firebase Authentication)
- Mural de avisos, publicado por administradores e lido por todos (Firestore)
- Restrição das operações de escrita a administradores (validação do token no PHP)

## Estrutura de pastas

```
├── index.html
├── css/style.css
├── js/
│   ├── firebase.js   (login Google e mural no Firestore)
│   ├── api.js        (AJAX com o PHP)
│   └── app.js        (interface)
├── api/
│   ├── animais.php   (CRUD e filtros)
│   └── admin.php     (informa se o usuário é administrador)
├── config/
│   ├── conexao.example.php
│   ├── conexao.php   (local, não versionado)
│   └── autorizacao.php (validação do token do Firebase)
├── firestore.rules   (regras de segurança do Firestore)
├── img/
├── uploads/          (fotos dos animais, não versionadas)
└── database/afada.sql
```

## Como executar localmente

1. Instale o XAMPP e inicie o **Apache** (e o MySQL, ou use outro servidor MySQL).
2. Coloque a pasta do projeto em `htdocs`.
3. Crie o banco `afada` e importe o arquivo `database/afada.sql`.
4. Copie `config/conexao.example.php` para `config/conexao.php` e preencha usuário e senha do banco.
5. Acesse `http://localhost/NOME_DA_PASTA/`.