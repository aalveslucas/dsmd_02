// src/controllers/paymentController.js
// Contém toda a lógica do fluxo de pagamento

const Transaction = require('../models/Transaction');
const { getChannel, QUEUES } = require('../config/rabbitmq');

// Função auxiliar para publicar mensagens na fila do RabbitMQ
function publishToQueue(queueName, data) {
  const channel = getChannel();
  const message = JSON.stringify(data);
  // Buffer.from converte o texto para o formato que o RabbitMQ aceita
  channel.sendToQueue(queueName, Buffer.from(message), { persistent: true });
  console.log(`[RabbitMQ] Mensagem enviada para fila "${queueName}":`, data);
}

// PASSO 1 — Receber solicitação de transação (via POST /transactions)
async function createTransaction(req, res) {
  try {
    const { userId, amount, description } = req.body;

    // Validação básica dos dados recebidos
    if (!userId || !amount) {
      return res.status(400).json({ error: 'userId e amount são obrigatórios.' });
    }

    // PASSO I — Salva a transação com status "pending" no banco
    const transaction = await Transaction.create({
      userId,
      amount,
      description,
      status: 'pending',
    });
    console.log(`[Payment] Transação criada com status PENDING. ID: ${transaction.id}`);

    // PASSO II — Publica mensagem na fila avisando que a solicitação foi recebida
    publishToQueue(QUEUES.TRANSACTION_RECEIVED, {
      transactionId: transaction.id,
      userId: transaction.userId,
      amount: transaction.amount,
      description: transaction.description,
      event: 'TRANSACTION_RECEIVED',
    });

    // Retorna imediatamente para o cliente (o restante é assíncrono)
    res.status(202).json({
      message: 'Transação recebida e sendo processada.',
      transactionId: transaction.id,
      status: transaction.status,
    });

    // PASSO IV — Simula o processamento do pagamento (ex: integração com gateway)
    // Em produção, isso seria uma chamada a um serviço externo de pagamento
    setTimeout(async () => {
      try {
        // Atualiza o status para "success" no banco
        await transaction.update({ status: 'success' });
        console.log(`[Payment] Transação CONFIRMADA. ID: ${transaction.id}`);

        // PASSO V — Publica mensagem na fila avisando que a transação foi confirmada
        publishToQueue(QUEUES.TRANSACTION_CONFIRMED, {
          transactionId: transaction.id,
          userId: transaction.userId,
          amount: transaction.amount,
          description: transaction.description,
          event: 'TRANSACTION_CONFIRMED',
        });
      } catch (err) {
        console.error('[Payment] Erro ao confirmar transação:', err.message);
      }
    }, 3000); // aguarda 3 segundos simulando o processamento

  } catch (error) {
    console.error('[Payment] Erro ao criar transação:', error.message);
    res.status(500).json({ error: 'Erro interno ao processar a transação.' });
  }
}

// Busca todas as transações (útil para testes e conferência)
async function listTransactions(req, res) {
  try {
    const transactions = await Transaction.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar transações.' });
  }
}

// Busca uma transação pelo ID
async function getTransaction(req, res) {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) return res.status(404).json({ error: 'Transação não encontrada.' });
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar transação.' });
  }
}

module.exports = { createTransaction, listTransactions, getTransaction };
