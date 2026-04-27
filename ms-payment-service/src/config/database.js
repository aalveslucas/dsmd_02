// src/config/database.js
// Configuração da conexão com o banco de dados PostgreSQL usando Sequelize (ORM)

const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false, // coloque true se quiser ver as queries SQL no console
  }
);

module.exports = sequelize;
