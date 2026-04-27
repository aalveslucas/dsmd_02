// src/models/Transaction.js
// Define a estrutura (tabela) de transações no banco de dados

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4, // gera um ID único automaticamente
    primaryKey: true,
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'ID do usuário que realizou a compra',
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Valor da transação em reais',
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Descrição do produto/serviço',
  },
  status: {
    type: DataTypes.ENUM('pending', 'success', 'failed'),
    defaultValue: 'pending', // toda transação começa como pendente
    comment: 'Status atual da transação',
  },
}, {
  tableName: 'transactions',
  timestamps: true, // adiciona createdAt e updatedAt automaticamente
});

module.exports = Transaction;
