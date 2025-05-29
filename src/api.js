import express from 'express';
import * as db from './db.js';
import multer from 'multer';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import path from 'path';
import { existsSync, mkdirSync, unlink, readFile } from 'fs';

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

// eslint-disable-next-line new-cap
const router = express.Router();

const uploadDir = './uploads';
if (!existsSync('uploads')) mkdirSync('uploads');

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const randomName = crypto.randomBytes(16).toString('hex');
    cb(null, `${randomName}.pdf`);
  },
});

const multerFileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

const multerUpload = multer({
  storage: multerStorage,
  fileFilter: multerFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

function deleteFile(fileName) {
  const filePath = path.join(process.cwd(), 'uploads', fileName);
  unlink(filePath, (err) => {
    if (err) {
      console.error('Error deleting file:', err);
    } else {
      console.log(`File deleted: ${filePath}`);
    }
  });
}

router.get('/subject_description/:subjectCode', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    res.status(404).json({ error: "Subject code doesn't exist!" });
  }
  try {
    const result = await db.getSubjectDescription(subjectCode);
    console.log('Subject description retrieved and sent');
    res.status(200).json(result[0][0]);
  } catch (err) {
    console.log(`Error while getting subject description: ${err.message}`);
    res.status(500).json({ error: 'Error while getting subject description' });
  }
});

router.post('/subjects', async (req, res) => {
  const code = req.body.code;
  const description = req.body.description;
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to create a subject' });
  }
  const username = req.user.username;
  if (!code || !description || !username) {
    return res.status(400).json({ error: 'Incorrect request data' });
  }
  try {
    const result = await db.getUserIdByUsername(username);
    if (!result[0]) {
      return res.status(500).send('Server error while creating subject');
    }
    if (result[0][0].id !== req.user.id) {
      return res.status(401).json({ error: 'You are not authorized for this operation' });
    }
    try {
      await db.insertSubject(code, result[0][0].id, description);
      console.log(`New subject created successfully: ${code}`);
      return res.status(200).json({});
    } catch (err2) {
      console.log(`Insert failed: ${err2.message}`);
      return res.status(500).json({ error: 'Error while creating subject' });
    }
  } catch (err) {
    console.log(`Error while getting user id: ${err.message}`);
    return res.status(500).send('Server error while creating subject');
  }
});

router.post('/delete_subject', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to delete a subject' });
  }
  const userId = req.user.id;
  const code = req.body.code;
  if (!code) {
    return res.status(400).json({ error: 'Subject code cannot be empty' });
  }
  try {
    const resultCheck = await db.checkSubject(code, userId);
    if (resultCheck[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to delete this subject' });
    }
    const result = await db.getFileNamesForProblemDescriptions(code);
    result[0].forEach((file) => deleteFile(file.file_name));
    try {
      await db.deleteProblems(code);
      console.log(`Problems deleted successfully for subject: ${code}`);
      try {
        await db.deleteSubject(code);
        console.log(`Subject deleted successfully: ${code}`);
        return res.status(200).json({});
      } catch (err3) {
        console.log(`Delete failed: ${err3.message}`);
        return res.status(404).json({ error: 'Subject with this code does not exists' });
      }
    } catch (err2) {
      console.log(`Deleting problems failed: ${err2.message}`);
      return res.status(500).json({ error: 'Server error while deleting related problems' });
    }
  } catch (err) {
    console.log(`Database error: ${err.message}`);
    return res.status(500).json({ error: 'Server error while deleting subject' });
  }
});

router.delete('/delete_problem/:id', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to delete a problem' });
  }
  const id = req.params.id;
  const userId = req.user.id;
  if (!id) {
    return res.status(400).json({ error: "Problem id doesn't exist!" });
  }
  try {
    const checkResult = await db.checkProblem(id, userId);
    if (checkResult[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to delete this problem' });
    }
    const result = await db.getFileNameForProblem(id);
    deleteFile(result[0][0].file_name);
    await db.deleteProblemById(id);
    console.log(`Problem deleted succesfully: ${id}`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while deleting problem: ${err.message}`);
    return res.status(400).json({ error: 'Error while deleting problem' });
  }
});

router.post('/problems', multerUpload.single('problemDescription'), async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to delete a problem' });
  }
  const code = req.body.code;
  const problemShortDescription = req.body.problemShortDescription;
  const problemDeadline = req.body.deadline;
  const fileHandler = req.file;
  const userId = req.user.id;
  if (!code || !problemDeadline || !problemShortDescription || !fileHandler) {
    return res.status(404).json({ error: 'Incorrect request data' });
  }
  try {
    const checkResult = await db.checkSubject(code, userId);
    if (checkResult[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to edit this subject' });
    }
    const result = await db.insertProblem(problemShortDescription, problemDeadline, fileHandler.filename, code);
    console.log(`Problem added successfully to ${code}`);
    return res.status(200).json({ id: result[0].insertId, fileName: fileHandler.filename });
  } catch (err) {
    console.log(`Problem insert failed: ${err.message}`);
    return res.status(500).json({ error: 'Could not insert the problem' });
  }
});

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username or Password empty!' });
  }
  try {
    const results = await db.getUserIdByUsername(username);
    console.log(results);
    if (results[0].length === 0) {
      const hashWithSalt = await bcrypt.hash(password, 10);
      const id = crypto.randomInt(100000, 1000000);
      await db.createUser(id, username, hashWithSalt);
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
    console.log(results);
    const user = results[0][0];
    const passwordHash = user.password;
    const match = await bcrypt.compare(password, passwordHash);
    if (match) {
      const token = jwt.sign({ id: user.id, username: user.username }, secret);
      res.cookie('token', token, { httpOnly: true, maxAge: 1000 * 3600 });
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
