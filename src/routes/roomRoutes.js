const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Room = require('../models/Room');
const Player = require('../models/Player');

/* ---------------- CREATE ROOM ---------------- */
router.post('/create', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const roomUUID = uuidv4();
    const playerUUID = uuidv4();

    const room = await Room.create({ roomId: roomUUID, status: 'WAITING' });

    const player = await Player.create({
      playerId: playerUUID,
      name,
      role: null,
      score: 0,
      roomId: room.id
    });

    res.json({
      roomId: room.roomId,
      playerId: player.playerId,
      name: player.name
    });
  } catch (err) {
    console.error("CREATE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------------- JOIN ROOM ---------------- */
router.post('/join', async (req, res) => {
  try {
    const { name, roomId } = req.body;
    if (!name || !roomId)
      return res.status(400).json({ error: 'Name and roomId required' });

    const room = await Room.findOne({ where: { roomId } });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const count = await Player.count({ where: { roomId: room.id } });
    if (count >= 4) return res.status(400).json({ error: 'Room full' });

    const playerId = uuidv4();
    const player = await Player.create({
      playerId,
      name,
      role: null,
      score: 0,
      roomId: room.id
    });

    res.json({
      roomId: room.roomId,
      playerId: player.playerId,
      name: player.name
    });
  } catch (err) {
    console.error("JOIN ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------------- ASSIGN ROLES ---------------- */
router.post('/assign/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ where: { roomId }, include: Player });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    if (room.Players.length !== 4)
      return res.status(400).json({ error: 'Need exactly 4 players' });

    const roles = ['RAJA', 'MANTRI', 'CHOR', 'SIPAHI']
      .sort(() => Math.random() - 0.5);

    for (let i = 0; i < 4; i++) {
      await room.Players[i].update({ role: roles[i] });
    }

    await room.update({ status: 'ASSIGNED' });
    res.json({ message: 'Roles assigned' });
  } catch (err) {
    console.error("ASSIGN ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------------- GET MY ROLE ---------------- */
router.get('/role/me/:roomId/:playerId', async (req, res) => {
  try {
    const { roomId, playerId } = req.params;

    const room = await Room.findOne({ where: { roomId }, include: Player });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const player = room.Players.find(p => p.playerId === playerId);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    res.json({ role: player.role });
  } catch (err) {
    console.error("ROLE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------------- GET PLAYERS ---------------- */
router.get('/players/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ where: { roomId }, include: Player });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    res.json({
      roomId: room.roomId,
      players: room.Players.map(p => ({
        playerId: p.playerId,
        name: p.name,
        role: p.role,
        score: p.score
      }))
    });
  } catch (err) {
    console.error("PLAYERS ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------------- GUESS ---------------- */
router.post('/guess/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    const { mantriId, guessedPlayerId } = req.body;

    if (!mantriId || !guessedPlayerId)
      return res.status(400).json({ error: 'mantriId and guessedPlayerId required' });

    const room = await Room.findOne({ where: { roomId }, include: Player });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const mantri = room.Players.find(p => p.playerId === mantriId);
    const chor = room.Players.find(p => p.role === 'CHOR');
    const sipahi = room.Players.find(p => p.role === 'SIPAHI');
    const raja = room.Players.find(p => p.role === 'RAJA');

    if (!mantri || mantri.role !== 'MANTRI')
      return res.status(400).json({ error: 'Invalid Mantri' });

    // Default scores
    raja.score = 1000;

    if (guessedPlayerId === chor.playerId) {
      mantri.score = 800;
      sipahi.score = 500;
      chor.score = 0;
    } else {
      mantri.score = 0;
      sipahi.score = 0;
      chor.score = 1300; // steals Mantri + Sipahi points
    }

    await Promise.all([
      mantri.save(),
      chor.save(),
      sipahi.save(),
      raja.save()
    ]);

    res.json({ message: 'Guess processed successfully' });
  } catch (err) {
    console.error("GUESS ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------------- RESULT ---------------- */
router.get('/result/:roomId', async (req, res) => {
  try {
    const room = await Room.findOne({ where: { roomId: req.params.roomId }, include: Player });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    res.json({
      roomId: room.roomId,
      players: room.Players.map(p => ({
        name: p.name,
        role: p.role,
        score: p.score
      }))
    });
  } catch (err) {
    console.error("RESULT ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
