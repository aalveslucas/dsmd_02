// src/messaging/consumer.js
// Consome mensagens das filas do RabbitMQ e dispara notificações

const amqp = require('amqplib');
const notificationService = require('../services/notificationService');
require('dotenv').config();

// Os mesmos nomes de fila definidos no serviço de pagamento
const QUEUES = {
  TRANSACTION_RECEIVED: 'transaction.received',
  TRANSACTION_CONFIRMED: 'transaction.confirmed',
};

async function startConsumer() {
  try {
    // Conecta ao RabbitMQ
    const connection = await amqp.connect(process.env.RABBITMQ_URL);
    const channel = await connection.createChannel();

    // Garante que as filas existam (idempotente — não recria se já existir)
    await channel.assertQueue(QUEUES.TRANSACTION_RECEIVED, { durable: true });
    await channel.assertQueue(QUEUES.TRANSACTION_CONFIRMED, { durable: true });

    // Processa apenas 1 mensagem por vez (evita sobrecarga)
    channel.prefetch(1);

    console.log('[Notification] Aguardando mensagens nas filas...');

    // --- CONSUMIDOR 1: fila de transação RECEBIDA ---
    // PASSO III — Lê a mensagem e notifica o usuário sobre o recebimento
    channel.consume(QUEUES.TRANSACTION_RECEIVED, async (msg) => {
      if (!msg) return;

      const data = JSON.parse(msg.content.toString());
      console.log('[Notification] Mensagem recebida da fila "transaction.received":', data);

      await notificationService.notifyTransactionReceived(data);

      // Confirma para o RabbitMQ que a mensagem foi processada com sucesso
      channel.ack(msg);
    });

    // --- CONSUMIDOR 2: fila de transação CONFIRMADA ---
    // PASSO VI — Lê a mensagem e notifica o usuário sobre a confirmação
    channel.consume(QUEUES.TRANSACTION_CONFIRMED, async (msg) => {
      if (!msg) return;

      const data = JSON.parse(msg.content.toString());
      console.log('[Notification] Mensagem recebida da fila "transaction.confirmed":', data);

      await notificationService.notifyTransactionConfirmed(data);

      channel.ack(msg);
    });

  } catch (error) {
    console.error('[Notification] Erro ao conectar ao RabbitMQ:', error.message);
    // Tenta reconectar após 5 segundos em caso de falha
    console.log('[Notification] Tentando reconectar em 5 segundos...');
    setTimeout(startConsumer, 5000);
  }
}

module.exports = { startConsumer };
