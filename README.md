# CompreFácil — Aplicação de Pagamento com Microsserviços

Projeto desenvolvido para o desafio **Desenvolvimento de Sistemas Distribuídos (DSMD)**.

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Postman/curl)                    │
│                    POST /api/transactions                        │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP (REST)
                             ▼
┌────────────────────────────────────────────────────────────────┐
│               ms-payment-service (porta 3001)                  │
│                                                                │
│  1. Salva transação com status "pending" no PostgreSQL         │
│  2. Publica na fila "transaction.received" → RabbitMQ         │
│  3. Responde ao cliente (202 Accepted)                         │
│  4. [após 3s] Confirma transação → status "success"           │
│  5. Publica na fila "transaction.confirmed" → RabbitMQ        │
└────────────────┬───────────────────────────────────────────────┘
                 │ AMQP (mensageria assíncrona)
                 ▼
┌────────────────────────────────────────────────────────────────┐
│                    RabbitMQ (porta 5672)                       │
│         Filas: transaction.received | transaction.confirmed    │
└────────────────┬───────────────────────────────────────────────┘
                 │ AMQP (mensageria assíncrona)
                 ▼
┌────────────────────────────────────────────────────────────────┐
│            ms-notification-service (porta 3002)                │
│                                                                │
│  PASSO III. Consome "transaction.received" → notifica usuário  │
│  PASSO VI.  Consome "transaction.confirmed" → notifica usuário │
└────────────────────────────────────────────────────────────────┘
```

## 📁 Estrutura de Pastas

```
comprefacil/
├── docker-compose.yml              ← Sobe PostgreSQL + RabbitMQ
├── ms-payment-service/
│   ├── package.json
│   ├── .env
│   └── src/
│       ├── index.js                ← Entrada do serviço
│       ├── config/
│       │   ├── database.js         ← Conexão PostgreSQL (Sequelize)
│       │   └── rabbitmq.js         ← Conexão RabbitMQ
│       ├── models/
│       │   └── Transaction.js      ← Modelo da tabela de transações
│       ├── controllers/
│       │   └── paymentController.js ← Lógica do fluxo de pagamento
│       └── routes/
│           └── paymentRoutes.js    ← Rotas REST
└── ms-notification-service/
    ├── package.json
    ├── .env
    └── src/
        ├── index.js                ← Entrada do serviço
        ├── messaging/
        │   └── consumer.js         ← Consumidor das filas RabbitMQ
        └── services/
            └── notificationService.js ← Lógica de envio de notificações
```

## ✅ Pré-requisitos

- [Node.js](https://nodejs.org/) v18 ou superior
- [Docker](https://www.docker.com/) e Docker Compose

## 🚀 Como Executar

### 1. Suba o PostgreSQL e o RabbitMQ com Docker

Na raiz do projeto (`comprefacil/`), execute:

```bash
docker-compose up -d
```

Aguarde alguns segundos. Para verificar se está rodando:

```bash
docker ps
```

> **Painel do RabbitMQ:** Acesse http://localhost:15672 (usuário: `admin`, senha: `admin123`)

---

### 2. Instale as dependências do serviço de pagamento

```bash
cd ms-payment-service
npm install
```

### 3. Inicie o serviço de pagamento

```bash
npm start
```

Você verá no terminal:
```
[Database] Conectado ao PostgreSQL e tabelas sincronizadas!
[RabbitMQ] Conectado com sucesso!
[Payment Service] Rodando em http://localhost:3001
```

---

### 4. Em outro terminal, instale as dependências do serviço de notificação

```bash
cd ms-notification-service
npm install
```

### 5. Inicie o serviço de notificação

```bash
npm start
```

Você verá no terminal:
```
[Notification] Aguardando mensagens nas filas...
[Notification Service] Rodando em http://localhost:3002
```

---

## 🧪 Testando o Fluxo Completo

### Usando curl (terminal):

```bash
curl -X POST http://localhost:3001/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "usuario123",
    "amount": 299.90,
    "description": "Tênis Esportivo Nike"
  }'
```

### Usando Postman:

- **Método:** POST  
- **URL:** `http://localhost:3001/api/transactions`  
- **Body (JSON):**
```json
{
  "userId": "usuario123",
  "amount": 299.90,
  "description": "Tênis Esportivo Nike"
}
```

### O que acontece após o POST:

| # | Onde | O que ocorre |
|---|------|-------------|
| I | Payment Service | Transação salva no banco com status `pending` |
| II | Payment → RabbitMQ | Mensagem publicada na fila `transaction.received` |
| III | Notification Service | Lê a fila e exibe notificação de recebimento |
| IV | Payment Service | Após 3s, atualiza status para `success` |
| V | Payment → RabbitMQ | Mensagem publicada na fila `transaction.confirmed` |
| VI | Notification Service | Lê a fila e exibe notificação de confirmação |

---

### Verificar transações no banco:

```bash
# Lista todas as transações
curl http://localhost:3001/api/transactions

# Busca por ID específico
curl http://localhost:3001/api/transactions/{id}
```

### Health checks:

```bash
curl http://localhost:3001/health   # Payment Service
curl http://localhost:3002/health   # Notification Service
```

---

## 🛑 Para encerrar

Pressione `Ctrl+C` nos dois terminais dos serviços e depois:

```bash
docker-compose down
```

## 📚 Tecnologias Utilizadas

| Tecnologia | Função |
|------------|--------|
| Node.js + Express | Framework HTTP dos microsserviços |
| Sequelize + PostgreSQL | ORM e banco de dados relacional |
| RabbitMQ (amqplib) | Sistema de mensageria assíncrona (AMQP) |
| Docker Compose | Orquestração dos serviços de infraestrutura |

## 🔗 Referências

- [ms-payment-service (referência)](https://github.com/thiagoromendes/ms-payment-service)
- [ms-notification-service (referência)](https://github.com/thiagoromendes/ms-notification-service)
