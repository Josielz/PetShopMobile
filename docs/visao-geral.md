# Visão geral e escopo

## Finalidade

O Pet Shop é um projeto acadêmico de sistema web. A implementação reúne uma interface administrativa, uma API para autenticação e consulta de serviços e um banco PostgreSQL integrado ao Supabase Auth.

## Escopo implementado

O frontend contém:

- login por e-mail e senha integrado à API, com sessão persistida no navegador;
- painel com indicadores de serviços, listagem de serviços e dados do perfil;
- encerramento de sessão manual ou automático quando o token expira.

O backend contém:

- verificação de saúde da API;
- login por e-mail e senha por meio do Supabase Auth;
- consulta do usuário autenticado e de seu perfil;
- listagem e consulta individual de serviços;
- respostas padronizadas para rotas inexistentes e erros internos.

O banco contém:

- perfis de usuários vinculados a `auth.users`;
- papéis `ADMIN` e `FUNCIONARIO`;
- serviços com nome, preço e indicação de atividade;
- políticas de Row Level Security para leitura autenticada.

Não existem no código atual operações de cadastro de funcionários, clientes, pets, produtos, vacinas, atendimentos ou relatórios. Esses módulos ficam como próximas etapas do projeto.

## Autoria e responsabilidades registradas

- Josiel — login e cadastro;
- Isaac — CRUD de pets;
- Leonardo — banco de dados e Supabase;
- João Henrique — dashboard e relatórios;
- Aaron — integrante da equipe, sem responsabilidade técnica especificada na documentação original.
