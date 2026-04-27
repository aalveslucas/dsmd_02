// src/index.js
// Ponto de entrada do microsserviço de notificação

require('dotenv').config();
const express = require('express');
const { startConsumer } = require('./messaging/consumer');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ service: 'ms-notification-service', status: 'ok' });
});

async function start() {
  try {
    // Inicia o consumidor de mensagens do RabbitMQ
    await startConsumer();

    // Inicia o servidor HTTP (usado apenas para health check neste serviço)
    app.listen(PORT, () => {
      console.log(`[Notification Service] Rodando em http://localhost:${PORT}`);
      console.log(`[Notification Service] Escutando filas do RabbitMQ...`);
    });
  } catch (error) {
    console.error('[Notification Service] Erro ao iniciar:', error.message);
    process.exit(1);
  }
}

start();
