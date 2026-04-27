// src/config/rabbitmq.js
// Gerencia a conexão com o RabbitMQ

const amqp = require('amqplib');
require('dotenv').config();

let connection = null;
let channel = null;

// Nomes das filas usadas neste projeto
const QUEUES = {
  TRANSACTION_RECEIVED: 'transaction.received',   // aviso de recebimento
  TRANSACTION_CONFIRMED: 'transaction.confirmed', // aviso de confirmação
};

async function connect() {
  try {
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();

    // Garante que as filas existam antes de usar
    await channel.assertQueue(QUEUES.TRANSACTION_RECEIVED, { durable: true });
    await channel.assertQueue(QUEUES.TRANSACTION_CONFIRMED, { durable: true });

    console.log('[RabbitMQ] Conectado com sucesso!');
    return channel;
  } catch (error) {
    console.error('[RabbitMQ] Erro ao conectar:', error.message);
    throw error;
  }
}

function getChannel() {
  if (!channel) throw new Error('Canal RabbitMQ não inicializado.');
  return channel;
}

module.exports = { connect, getChannel, QUEUES };
