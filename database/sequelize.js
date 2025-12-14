const { Sequelize } = require('sequelize');
const path = require('path');

// Create a new SQLite database (file-based)
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false // optional: disable SQL logs
});

module.exports = sequelize;
