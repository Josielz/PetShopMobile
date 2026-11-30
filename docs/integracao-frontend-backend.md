# Integração entre frontend e backend

## Integração atual

Frontend e backend estão no mesmo repositório e funcionam como aplicações npm independentes. A comunicação é feita por `fetch` no módulo `Frontend/src/services/api.js`, que usa a URL definida em `VITE_API_URL` (padrão `http://localhost:3000`).

Fluxo implementado:

1. a tela de login envia e-mail e senha para `POST /auth/login`;
2. o `accessToken`, `expiresAt` e os dados do usuário são guardados no `localStorage` (`petshop.session`);
3. ao reabrir o sistema com sessão salva, o frontend confirma o token em `GET /auth/me`; tokens inválidos ou expirados encerram a sessão;
4. o painel consome `GET /servicos` para exibir indicadores (total, ativos e inativos) e a tabela de serviços;
5. qualquer resposta `401` durante o uso encerra a sessão e retorna ao login;
6. o botão "Sair do sistema" apaga a sessão local.

O campo `tipo` do perfil define qual painel é aberto após o login:

- `ADMIN`: Painel Administrativo (`adminDashboard.jsx`), com funcionários, pets, produtos e relatórios;
- `FUNCIONARIO`: Área do Funcionário (`UserDashboard.jsx`), com início, pets, produtos e a lista de serviços vinda de `GET /servicos`. O funcionário não acessa o cadastro de funcionários nem os relatórios.

Os dois painéis compartilham os registros de pets e produtos guardados no `localStorage`. Essa separação é apenas de interface: o backend ainda não aplica autorização por papel. O frontend nunca recebe a chave `service_role`.

O backend libera CORS para as origens listadas em `CORS_ORIGIN` (padrão: `http://localhost:5173` e `http://127.0.0.1:5173`).

## Contrato disponível no backend

A API disponibiliza:

| Método | Caminho | Autenticação | Uso |
|---|---|---:|---|
| `GET` | `/health` | Não | Verificação da aplicação HTTP. |
| `POST` | `/auth/login` | Não | Autenticação por e-mail e senha. |
| `GET` | `/auth/me` | Sim | Consulta do usuário e perfil atuais. |
| `GET` | `/servicos` | Sim | Listagem de serviços. |
| `GET` | `/servicos/:id` | Sim | Consulta de um serviço. |

Os contratos completos estão em [API HTTP](api.md).
