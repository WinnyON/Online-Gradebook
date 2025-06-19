import express from 'express';
import * as db from './db.js';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { readFile } from 'fs';

let secret = '';
function readJsonFile(filePath) {
  readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading the file:', err);
      return;
    }
    try {
      const jsonData = JSON.parse(data);
      secret = jsonData.secret;
    } catch (parseError) {
      console.error('Error parsing JSON:', parseError);
    }
  });
}

readJsonFile('./secret.json');

const router = new express.Router();

router.post('/register', async (req, res) => {
  const { username, password, fullName } = req.body;
  if (!username || !password || !fullName) {
    return res.status(400).json({ error: 'Username, Password, or Full Name empty!' });
  }
  try {
    const results = await db.getUserIdByUsername(username);
    if (results[0].length === 0) {
      const hashWithSalt = await bcrypt.hash(password, 10);
      const id = crypto.randomInt(100000, 10000000);
      await db.createUser(id, username, hashWithSalt, fullName);
      return res.status(200).json({});
    }
    return res.status(400).json({ error: 'User already exists with this username' });
  } catch (err) {
    console.log(`Error while creating user: ${err.message}`);
    return res.status(500).json({ error: 'Server error while creating user.' });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username or Password empty!' });
  }
  try {
    const results = await db.getUserByUsername(username);
    if (results[0].length === 0) {
      return res.status(401).json({ error: 'Username or password incorrect' });
    }
    const user = results[0][0];
    const passwordHash = user.password;
    const match = await bcrypt.compare(password, passwordHash);
    if (match) {
      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, secret);
      res.cookie('token', token, { httpOnly: true, maxAge: 10000 * 3600 });
      return res.status(200).json({});
    }
    return res.status(401).json({ error: 'Username or password incorrect' });
  } catch (err) {
    console.log(`Error while logging user in: ${err.message}`);
    return res.status(500).json({ error: 'Server error while logging in.' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', { httpOnly: true });
  res.json({ message: 'Logout successful!' });
});

export default router;
