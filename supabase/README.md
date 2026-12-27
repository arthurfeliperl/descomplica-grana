# Banco de dados — Supabase

## O que será criado

A migration em `supabase/migrations` cria as tabelas de usuário, perfil pessoal,
perfil de investidor, respostas do questionário e pagamentos no PostgreSQL do
Supabase.

- `usuarios.id` referencia `auth.users.id`; senhas e credenciais ficam somente
  sob responsabilidade do Supabase Auth.
- Um trigger cria automaticamente a linha em `usuarios` quando uma conta é
  criada no Supabase Auth. O nome é obtido dos metadados (`nome`, `name` ou
  `full_name`) e, na ausência deles, do endereço de e-mail.
- Perfil pessoal é limitado a um registro por usuário.
- Perfis de investidor mantêm histórico, mas um índice garante somente um perfil
  ativo por usuário.
- Respostas são vinculadas ao perfil e não podem repetir o número da questão.
- Valores de pagamento são armazenados em centavos; exclusão do usuário é
  bloqueada quando existem pagamentos, para preservar o histórico financeiro.
- RLS permite que cada usuário consulte seus próprios dados. Gravação de
  pagamentos, classificação de investidor e respostas deve ocorrer pelo
  backend confiável, não diretamente pelo navegador.

## Aplicar no projeto Supabase

1. Instale a [Supabase CLI](https://supabase.com/docs/guides/cli) e autentique:

   ```sh
   supabase login
   ```

2. Vincule esta pasta ao projeto (o `project-ref` está nas configurações do
   projeto Supabase):

   ```sh
   supabase link --project-ref <PROJECT_REF>
   ```

3. Envie as migrations pendentes:

   ```sh
   supabase db push
   ```

O arquivo `config.toml` contém apenas o identificador local do projeto; o
vínculo remoto e credenciais não são versionados. Não coloque `service_role`
keys ou senhas no repositório.

## Desenvolvimento local

Com Docker instalado, inicie o Supabase local e aplique as migrations:

```sh
supabase start
supabase db reset
```

`db reset` recria o banco local e aplica todas as migrations. Não use esse
comando no banco de produção.

## Próximas alterações de schema

Crie uma nova migration em vez de editar uma migration já aplicada:

```sh
supabase migration new descricao_da_alteracao
```

Edite o SQL gerado em `supabase/migrations`, teste localmente com `supabase db
reset` e então aplique no ambiente remoto com `supabase db push`.

## Observações de implementação

- A API do Supabase expõe apenas as linhas autorizadas pelas políticas RLS.
- O `service_role` ignora RLS e deve existir exclusivamente em ambiente
  confiável de servidor; nunca o use no frontend.
- A aplicação deve enviar os metadados de nome ao criar a conta no Auth ou
  permitir que o usuário atualize seu nome em `usuarios`.
- Antes de integrar os formulários, confirme que os valores e faixas gravados
  correspondem às opções reais dos questionários.
