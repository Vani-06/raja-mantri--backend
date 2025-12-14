const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sequelize');
const Room = require('./Room');

const Player = sequelize.define('Player', {
  playerId: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.STRING, // RAJA / MANTRI / CHOR / SIPAHI
    defaultValue: null
  },
  score: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
});

// Associations
Room.hasMany(Player, { foreignKey: 'roomId' });
Player.belongsTo(Room, { foreignKey: 'roomId' });

module.exports = Player;
