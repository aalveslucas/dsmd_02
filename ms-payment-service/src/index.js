// src/index.js
// Ponto de entrada do microsserviço de pagamento

require('dotenv').config();
const express = require('express');
const sequelize = require('./config/database');
const { connect: connectRabbitMQ } = require('./config/rabbitmq');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware para interpretar JSON no corpo das requisições
app.use(express.json());

// Rota de health check — confirma que o serviço está no ar
app.get('/health', (req, res) => {
  res.json({ service: 'ms-payment-service', status: 'ok' });
});

// Registra as rotas de pagamento com o prefixo /api
app.use('/api', paymentRoutes);

// Inicializa tudo em sequência: banco → RabbitMQ → servidor HTTP
async function start() {
  try {
    // Conecta ao banco e cria as tabelas se não existirem
    await sequelize.sync({ alter: true });
    console.log('[Database] Conectado ao PostgreSQL e tabelas sincronizadas!');

    // Conecta ao RabbitMQ
    await connectRabbitMQ();

    // Inicia o servidor HTTP (REST)
    app.listen(PORT, () => {
      console.log(`[Payment Service] Rodando em http://localhost:${PORT}`);
      console.log(`[Payment Service] Endpoints disponíveis:`);
      console.log(`  POST http://localhost:${PORT}/api/transactions`);
      console.log(`  GET  http://localhost:${PORT}/api/transactions`);
      console.log(`  GET  http://localhost:${PORT}/api/transactions/:id`);
    });
  } catch (error) {
    console.error('[Payment Service] Erro ao iniciar:', error.message);
    process.exit(1);
  }
}

start();
