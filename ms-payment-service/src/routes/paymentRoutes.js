// src/routes/paymentRoutes.js
// Define as rotas REST do serviço de pagamento

const express = require('express');
const router = express.Router();
const { createTransaction, listTransactions, getTransaction } = require('../controllers/paymentController');

// POST /transactions — Recebe uma nova solicitação de transação
router.post('/transactions', createTransaction);

// GET /transactions — Lista todas as transações (para conferência/testes)
router.get('/transactions', listTransactions);

// GET /transactions/:id — Busca uma transação específica pelo ID
router.get('/transactions/:id', getTransaction);

module.exports = router;
