const express = require("express");
const app = express();

// Allow JSON request bodies
app.use(express.json());
const roomRoutes = require('./routes/roomRoutes');
app.use('/room', roomRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Server is running!");
});

const sequelize = require('../database/sequelize');
const Room = require('./models/Room');
const Player = require('./models/Player');

sequelize.sync({ alter: true }).then(() => {
  console.log('Database synced');
  app.listen(3000, () => {
    console.log('Server started on port 3000');
  });
});

// Start the server
app.listen(3000, () => {
  console.log("Server started on port 3000");
});
