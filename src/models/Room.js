const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sequelize');

const Room = sequelize.define('Room', {
  roomId: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'WAITING' // WAITING → ASSIGNED → GUESSING → RESULT
  }
});

module.exports = Room;
