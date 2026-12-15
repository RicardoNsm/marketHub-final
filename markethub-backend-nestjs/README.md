# 🚀 MarketHub API — Backend

<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="NestJS Logo" />
</p>

<p align="center">
  API RESTful desenvolvida com NestJS e TypeScript para o projeto MarketHub.
</p>

---

## 📌 Sobre o projeto

O **MarketHub** é uma plataforma voltada ao comércio eletrônico, com foco na divulgação e comercialização de produtos por meio de marketplaces e programas de afiliados.

Este repositório contém o backend da aplicação, responsável pelo processamento das requisições, gerenciamento de dados, autenticação de usuários e execução das regras de negócio.

A API utiliza o framework NestJS e segue uma arquitetura modular, buscando facilitar a organização, manutenção e expansão do sistema.

## 🎯 Objetivos

- Desenvolver uma API RESTful utilizando NestJS.
- Aplicar TypeScript no desenvolvimento backend.
- Utilizar arquitetura modular.
- Implementar autenticação e proteção de rotas.
- Gerenciar dados utilizando Prisma ORM.
- Desenvolver funcionalidades para o comércio eletrônico.
- Integrar o backend com a interface frontend.
- Aplicar boas práticas de desenvolvimento.
- Trabalhar com versionamento e colaboração em equipe.

## 🛠️ Tecnologias utilizadas

| **Tecnologia** | **Finalidade** |
|---|---|
| Node.js | Ambiente de execução do backend |
| TypeScript | Linguagem de programação |
| NestJS | Framework utilizado para desenvolver e estruturar a API |
| Prisma ORM | Comunicação e gerenciamento das operações com o banco de dados |
| PostgreSQL / SQLite | Bancos de dados relacionais, conforme configuração do ambiente |
| JWT (JSON Web Token) | Autenticação e autorização de usuários |
| class-validator | Validação dos dados recebidos pela API |
| class-transformer | Transformação de objetos e dados |
| Swagger | Documentação e visualização interativa dos endpoints |
| Git | Controle de versão do código-fonte |
| GitHub | Hospedagem do repositório e colaboração entre os integrantes |
| Postman | Testes e validação das requisições HTTP |

## 🏗️ Arquitetura

O projeto utiliza uma arquitetura modular baseada nos recursos oferecidos pelo NestJS.

### Fluxo de funcionamento

```text
Requisição HTTP
      |
      v
Controller
      |
      v
Service
      |
      v
Prisma ORM
      |
      v
Banco de Dados
      |
      v
Resposta HTTP
```

### Camadas da aplicação

- **Module:** organiza os componentes e funcionalidades da aplicação.
- **Controller:** recebe e direciona as requisições HTTP.
- **Service:** concentra as regras de negócio.
- **DTO:** define a estrutura e validação dos dados recebidos.
- **Prisma ORM:** realiza as operações de acesso ao banco de dados.
- **Guards:** controlam o acesso às rotas protegidas.

### Arquitetura de microsserviços da Shopee

O MarketHub mantém a API principal e adiciona um microsserviço independente
para a integração com a Shopee. A API não acessa diretamente a API de
afiliados: ela envia mensagens ao `shopee-service` pelo RabbitMQ.

```mermaid
flowchart LR
    Frontend[Frontend MarketHub] -->|HTTP| API[MarketHub API]
    API -->|send: padrão Shopee| RabbitMQ[(RabbitMQ)]
    RabbitMQ -->|mensagem RMQ| ShopeeService[Shopee Service]
    ShopeeService -->|HTTPS + SHA256| Affiliate[Shopee Affiliate API]
    Affiliate -->|resposta| ShopeeService
    ShopeeService -->|resposta RMQ| RabbitMQ
    RabbitMQ -->|resposta| API
```

**MarketHub API**

- Mantém usuários, autenticação, produtos, lojas, carrinho, financeiro e
  demais regras do domínio.
- Recebe requisições do frontend.
- Usa `ShopeeService` como cliente RMQ para gerar links e consultar
  conversões.
- Não contém credenciais da Shopee.

**Shopee Service**

- É uma aplicação NestJS independente em `apps/shopee-service`.
- Mantém a comunicação HTTPS com a API de afiliados da Shopee.
- Preserva a assinatura SHA256, a geração de links, a consulta de conversões,
  a paginação por `scrollId`/`hasNextPage` e o `trackingId`.
- Retorna respostas ou erros estruturados ao MarketHub API.

**RabbitMQ**

- Atua como broker assíncrono entre os dois serviços.
- Usa a fila `shopee_queue` por padrão.
- A API publica mensagens com os padrões
  `shopee.generate-affiliate-link` e `shopee.get-conversions`.
- A fila durável permite que mensagens aguardem o microsserviço estar
  disponível.

### Execução local

1. Configure a API principal:

```bash
cd markethub-backend-nestjs
cp .env.example .env
npm install
npm run start:dev
```

2. Em outro terminal, configure e inicie o microsserviço:

```bash
cd apps/shopee-service
cp .env.example .env
npm install
npm run start:dev
```

3. Inicie o RabbitMQ:

```bash
docker compose up -d rabbitmq
```

No arquivo `.env` do `shopee-service`, informe `SHOPEE_APP_ID`,
`SHOPEE_SECRET` e `SHOPEE_API_URL`. Esses valores não devem ficar no código
ou na API principal.

### Execução com Docker Compose

Na raiz do repositório:

```bash
cp .env.example .env
# Informe as credenciais da Shopee no .env
docker compose up --build
```

Os serviços ficam disponíveis em:

- MarketHub API: `http://localhost:3000`
- RabbitMQ AMQP: `localhost:5672`
- RabbitMQ Management: `http://localhost:15672`

### Teste da comunicação RMQ

Os testes unitários não fazem chamadas reais à Shopee:

```bash
cd markethub-backend-nestjs
npm test

cd ../apps/shopee-service
npm test
```

Para verificar a comunicação entre a API principal e o microsserviço sem
consultar a Shopee, mantenha o RabbitMQ e o `shopee-service` ativos e execute:

```bash
cd markethub-backend-nestjs
npm run test:rmq
```

O script envia uma mensagem deliberadamente inválida. A resposta de erro
confirmada pelo microsserviço prova que a comunicação RMQ está funcionando,
sem usar credenciais ou realizar uma chamada externa.

### Vantagens para o MarketHub

- Isola credenciais e a comunicação externa da API principal.
- Permite evoluir ou reiniciar a integração da Shopee sem alterar o restante
  do domínio.
- Reduz acoplamento: a API depende de padrões de mensagens, não da
  implementação HTTP da Shopee.
- Facilita demonstração acadêmica de comunicação distribuída com filas,
  respostas RPC e tratamento de erros.

## 📂 Estrutura do projeto

```text
src/
├── common/
│   ├── guards/
│   └── services/
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── products/
│   └── carts/
│       ├── carts.controller.ts
│       ├── carts.service.ts
│       ├── carts.module.ts
│       └── carts.dto.ts
│
├── prisma/
│   └── prisma.service.ts
│
├── app.module.ts
└── main.ts

prisma/
└── schema.prisma
```

*Estrutura resumida dos principais diretórios e módulos da aplicação.*

## ⚙️ Instalação

Primeiramente, clone o repositório:

```bash
git clone https://github.com/RicardoNsm/markethub-backend-nestjs.git
```

Entre na pasta do projeto:

```bash
cd markethub-backend-nestjs
```

Instale as dependências:

```bash
npm install
```

## 🔧 Configuração

Crie um arquivo `.env` na raiz do projeto, utilizando o `.env.example` como referência, caso esteja disponível.

Configure as variáveis necessárias para a execução da aplicação, incluindo:

- Conexão com o banco de dados.
- Chave secreta utilizada na autenticação JWT.
- Outras configurações exigidas pelos módulos da aplicação.

> **Importante:** não compartilhe credenciais, tokens ou arquivos `.env` com informações privadas no repositório.

Após configurar o ambiente, execute os comandos do Prisma necessários para preparar o banco de dados, conforme a configuração do projeto.

## ▶️ Execução

Para iniciar a aplicação em modo de desenvolvimento:

```bash
npm run start:dev
```

Para compilar o projeto:

```bash
npm run build
```

Para iniciar a versão de produção:

```bash
npm run start:prod
```

Durante o desenvolvimento, a API pode ser acessada localmente em:

```text
http://localhost:3000
```

## 🌐 Endpoints

As rotas versionadas utilizam o prefixo `/v1`.

### 🔐 Auth

Módulo responsável pela autenticação dos usuários e geração de tokens de acesso.

A autenticação utiliza JWT para permitir o acesso às funcionalidades protegidas da aplicação.

### 👤 Users

Módulo responsável pelo gerenciamento dos usuários da plataforma.

Entre suas responsabilidades estão o cadastro, gerenciamento e identificação dos usuários.

### 🛍️ Products

Módulo responsável pelo gerenciamento dos produtos disponíveis na plataforma.

Contempla informações dos produtos, disponibilidade e dados necessários para as funcionalidades de comércio eletrônico.

### 🛒 Carts

Módulo responsável pelo gerenciamento do carrinho de compras dos usuários autenticados.

Todas as rotas do carrinho exigem autenticação JWT.

| **Método** | **Rota** | **Descrição** |
|---|---|---|
| GET | `/v1/carts` | Lista os produtos do carrinho |
| POST | `/v1/carts` | Adiciona um produto ao carrinho |
| PUT | `/v1/carts/:productId` | Atualiza a quantidade de um produto |
| DELETE | `/v1/carts/:productId` | Remove um produto específico |
| DELETE | `/v1/carts` | Remove todos os produtos do carrinho |

### 💰 Financeiro e afiliados

As conversões Shopee são sincronizadas na inicialização e a cada hora, consultando os últimos 30 dias. O `utmContent` da conversão é associado ao `trackingId` de um link ou produto; pedidos repetidos atualizam a venda existente, e somente comissões aprovadas compõem o saldo da carteira.

As rotas financeiras exigem autenticação JWT:

| **Método** | **Rota** | **Descrição** |
|---|---|---|
| GET | `/v1/finance/wallet` | Consulta o saldo da carteira |
| GET | `/v1/finance/wallet/transactions` | Lista até 50 vendas do usuário |
| GET | `/v1/finance/dashboard` | Retorna saldo, comissões aprovadas e pendentes, contagem e vendas recentes |

#### Adicionar produto ao carrinho

**POST** `/v1/carts`

Corpo da requisição:

```json
{
  "productId": "uuid-do-produto"
}
```

#### Atualizar quantidade de um produto

**PUT** `/v1/carts/:productId`

Corpo da requisição:

```json
{
  "quantity": 2
}
```

#### Funcionalidades do carrinho

- Associação dos itens ao usuário autenticado.
- Verificação da existência dos produtos.
- Verificação da disponibilidade dos produtos.
- Verificação do estoque.
- Adição de produtos ao carrinho.
- Atualização da quantidade de produtos.
- Remoção individual de produtos.
- Limpeza completa do carrinho.

## 🔒 Segurança

A API utiliza mecanismos para proteger os dados e controlar o acesso às funcionalidades.

Entre os recursos utilizados estão:

- Autenticação por JWT.
- Proteção de rotas utilizando Guards.
- Validação de dados com DTOs e class-validator.
- Configuração de variáveis de ambiente.
- Controle de acesso às funcionalidades autenticadas.

## 🧪 Testes

Durante o desenvolvimento, as requisições HTTP podem ser testadas utilizando ferramentas como Postman.

Para verificar se o projeto compila corretamente, execute:

```bash
npm run build
```

## 📈 Roadmap

O projeto está em desenvolvimento e poderá receber novas funcionalidades e melhorias.

- [x] Estrutura inicial da API com NestJS.
- [x] Organização modular.
- [x] Integração com Prisma ORM.
- [x] Autenticação JWT.
- [x] Proteção de rotas.
- [x] Implementação das operações do carrinho.
- [ ] Testes automatizados.
- [ ] Paginação e otimização das consultas.
- [ ] Logs estruturados.
- [ ] Docker.
- [ ] Melhorias e novas funcionalidades da plataforma.

## 📝 Padrão de commits

Para manter o histórico de alterações organizado, o projeto utiliza os seguintes prefixos:

| **Prefixo** | **Finalidade** |
|---|---|
| `feat` | Adição de novas funcionalidades |
| `fix` | Correção de problemas |
| `refactor` | Refatoração de código |
| `docs` | Alterações na documentação |
| `chore` | Tarefas de manutenção |
| `test` | Adição ou alteração de testes |

Exemplo:

```bash
git commit -m "feat: implement cart module"
```

## 🤝 Contribuição

As contribuições são realizadas por meio de branches e Pull Requests, permitindo que as alterações sejam revisadas pelos integrantes da equipe.

Fluxo de contribuição:

```bash
git checkout -b feature/nova-funcionalidade
git add .
git commit -m "feat: descrição da funcionalidade"
git push origin feature/nova-funcionalidade
```

Após enviar as alterações, abra um Pull Request para revisão da equipe.

## 👥 Equipe de desenvolvimento

| **Integrante** | **GitHub** |
|---|---|
| Marcelo Henrique | [@marcelohasilva](https://github.com/marcelohasilva) |
| Ricardo João | [@RicardoNsm](https://github.com/RicardoNsm) |
| Gabriel Lopes | [@Gabriel-lopes06](https://github.com/Gabriel-lopes06) |
| Thiago Ruan | [@ThyagoRuan](https://github.com/ThyagoRuan) |

---

<p align="center">
  Desenvolvido em equipe como parte do projeto MarketHub.
</p>
