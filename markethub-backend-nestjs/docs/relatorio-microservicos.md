# Relatório técnico — Arquitetura distribuída e microsserviços do MarketHub

**Projeto:** Sistemas Distribuídos  
**Data:** 14 de dezembro de 2026  
**Repositório analisado:** `RicardoNsm/markethub-backend-nestjs`  
**Equipe:** Marcelo Henrique, Ricardo João, Gabriel Lopes e Thiago Ruan

## 1. Contexto e objetivo

O MarketHub é uma plataforma de comércio eletrônico voltada à divulgação e comercialização de produtos, com autenticação, usuários, lojas, produtos, favoritos, carrinho, vendas, carteira e integração com afiliados da Shopee.

Este relatório avalia a arquitetura atual do repositório e a relação dela com o pedido do professor: frontend, backend e banco em containers separados, backend replicável, comunicação distribuída, tabela de falhas e evidências dos testes.

> **Conclusão executiva:** a arquitetura distribuída foi implementada e validada localmente. O `docker-compose` sobe frontend, gateway Nginx, duas réplicas do backend, PostgreSQL, RabbitMQ e o serviço Shopee. Os testes de falha mostraram continuidade da API com uma réplica caída, persistência do banco e pontos únicos ainda existentes.

### Escopo observado

- API principal em NestJS/TypeScript.
- Prisma ORM com PostgreSQL.
- JWT para autenticação.
- Uploads de lojas gravados em `uploads/stores`.
- Cliente RabbitMQ para os padrões `shopee.generate-affiliate-link` e `shopee.get-conversions`.
- Dockerfiles para backend, frontend e serviço Shopee.
- `docker-compose.yml` com frontend, gateway, banco, fila e réplicas.

<div style="page-break-after: always;"></div>

## 2. Arquitetura atual e arquitetura esperada

### Arquitetura implementada

```text
Navegador -> Nginx :8080
             |-- / --------> Frontend Next.js
             `-- /api ------> Backend réplica 1
                              Backend réplica 2
                                  |
                                  +--> PostgreSQL
                                  +--> RabbitMQ --> Shopee Service
```

O PostgreSQL fica em container com volume persistente. Os uploads de lojas usam um volume compartilhado entre as réplicas. O JWT permanece no cliente, portanto o backend não mantém sessão em memória.

### Arquitetura distribuída

```text
Cliente
  |
  | HTTP :8080
  v
Frontend / Nginx
  |
  | /api
  v
Backend réplica 1 <----> Backend réplica 2
  |                           |
  +-----------+---------------+
              |
              v
       Banco em container
       (volume persistente)

Backend -> RabbitMQ -> Shopee Service -> API Shopee
```

O gateway Nginx é o ponto de entrada. Ele envia páginas ao frontend e `/api` ao serviço backend. O Docker DNS resolve o nome `markethub-api` para as duas réplicas.

### Diferença entre “módulo” e “microsserviço”

Os módulos `auth`, `users`, `products`, `stores`, `carts`, `finance` e `sales` são módulos internos do NestJS. O `shopee-service` é o microsserviço independente: ele recebe mensagens RMQ e acessa a API externa.

<div style="page-break-after: always;"></div>

## 3. Caminho de uma requisição e decisões distribuídas

### Caminho HTTP

1. O navegador acessa o frontend.
2. O frontend envia `/api/...` ao balanceador Nginx.
3. O Nginx escolhe uma réplica do backend.
4. O controller recebe a requisição e valida o DTO.
5. O guard verifica o JWT, quando a rota exige autenticação.
6. O service aplica a regra de negócio.
7. O Prisma consulta o banco.
8. A resposta retorna pela mesma cadeia.

### Caminho da integração Shopee

1. O backend chama `ShopeeService`.
2. O serviço publica uma mensagem no RabbitMQ.
3. A fila `shopee_queue` preserva a mensagem enquanto o consumidor está indisponível.
4. O `shopee-service` deveria receber o padrão, acessar a API da Shopee e responder.
5. O backend recebe a resposta RPC e continua o fluxo.

Os padrões usados são:

- `shopee.generate-affiliate-link`
- `shopee.get-conversions`

### Estado e replicação

| Dado | Local atual | Decisão para replicação |
|---|---|---|
| Sessão/JWT | Token enviado pelo cliente; backend não mantém sessão | Pode ser replicado, pois não há sessão em memória |
| Dados do domínio | PostgreSQL em container | Volume persistente compartilhado pelo banco |
| Uploads de lojas | Volume Docker compartilhado | Disponível para todas as réplicas |
| Imagens de produtos | Cloudinary | Já é externo e adequado a múltiplas réplicas |
| Fila RabbitMQ | Broker externo esperado | Não deve ser replicado sem configuração de cluster |
| Credenciais Shopee | Esperadas no serviço separado | Não devem ficar no backend principal |

O backend pode ser escalado porque não mantém sessão em memória e usa banco/arquivos compartilhados. O banco não deve ser escalado como várias cópias simples sem cluster, pois isso pode causar inconsistências.

<div style="page-break-after: always;"></div>

## 4. Tabela de falhas

A tabela abaixo registra o comportamento observado durante os testes locais.

| Componente que cai | O usuário percebe | Reação esperada | Dados perdidos | Demonstração / estado |
|---|---|---|---|---|
| Uma réplica do backend | Nada | Nginx usa a outra réplica | Nenhum | **Testado:** 10 requisições retornaram `200` |
| Todas as réplicas do backend | API retorna `502`; frontend continua | Reiniciar as réplicas restaura a API | Nenhum | **Testado:** ambos os containers foram parados |
| Frontend | Site retorna `502` | API continua disponível | Nenhum | **Testado:** frontend parado; API retornou `200` |
| Banco | Leituras e gravações falham | API retorna `500`; reconecta ao voltar | Nenhum, com volume | **Testado:** usuário permaneceu após reinício |
| RabbitMQ | Integração Shopee fica indisponível | API principal continua no ar | Nenhum, com fila durável | **Testado:** API de saúde retornou `200` |
| Shopee Service | Operação Shopee excede tempo | API principal continua no ar | Nenhum | **Testado:** endpoint ficou sem resposta; API permaneceu ativa |
| Volume de uploads | Arquivos podem ficar indisponíveis | Volume compartilhado mantém arquivos | Nenhum no teste | **Não testado:** não houve upload durante a falha |

### O que acontece com POST em andamento?

Se a réplica cair após gravar no banco e antes da resposta, o cliente pode repetir o POST. Sem idempotência, o pedido pode ser processado duas vezes. A solução é usar chave de idempotência ou restrição única no banco para operações críticas.

### Ponto único de falha

O frontend permanece ponto único de falha, pois há apenas uma réplica. O banco também é ponto único lógico; o volume preserva dados, mas não oferece alta disponibilidade.

<div style="page-break-after: always;"></div>

## 5. Evidências e validações realizadas

### Validação do código

Foram executados os seguintes comandos no ambiente do projeto:

```text
cmd /d /c "npm test -- --runInBand
  modules/affiliates/integrations/shopee/shopee.service.spec.ts"

Test Suites: 1 passed, 1 total
Tests:       3 passed, 3 total
```

Os testes confirmam:

- o `ShopeeService` é instanciado;
- o padrão de geração de link é publicado com os parâmetros corretos;
- o padrão de conversões é publicado com datas ISO.

Também foi executado:

```text
cmd /d /c "npm run build"

> nest build
```

O comando terminou com sucesso.

### Evidências do Docker

```text
docker compose ps

db                 Up (healthy)
frontend           Up (healthy)
gateway            Up (healthy)
markethub-api-1    Up (healthy)
markethub-api-2    Up (healthy)
rabbitmq           Up (healthy)
shopee-service     Up
```

Os testes de falha produziram os resultados:

```text
Uma réplica parada: 10/10 requisições = 200
Todas as réplicas paradas: API = 502; frontend = 200
Frontend parado: frontend = 502; API = 200
Banco parado: rota de usuários = 500
Banco reiniciado: usuário criado permaneceu
RabbitMQ parado: API de saúde = 200
Shopee parado: endpoint excedeu tempo; API = 200
```

### Limitações atuais

- **Frontend ponto único:** uma réplica do frontend pode tirar o site do ar.
- **Banco ponto único:** o volume preserva dados, mas não replica o PostgreSQL.
- **Shopee sem timeout:** a operação pode ficar esperando quando o consumidor não responde.
- **Sem idempotência:** um POST repetido pode ser processado duas vezes.
- **Sem backup automático:** o volume precisa de estratégia de backup.

## 6. Plano para concluir o projeto

### Próximos passos

1. Replicar o frontend ou usar um balanceador externo.
2. Configurar cluster/replica do PostgreSQL.
3. Adicionar timeout e idempotência às operações críticas.
4. Automatizar backup do volume.
5. Registrar prints finais no PDF e criar a tag `entrega-final`.

### Equipe

A contribuição individual deve ser confirmada pelo histórico de commits e pelas tarefas realizadas antes da entrega.

