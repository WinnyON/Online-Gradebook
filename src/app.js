import express from 'express';
import { existsSync, mkdirSync, unlink } from 'fs';
import cors from 'cors';
import bodyParser from 'body-parser';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import ejs from 'ejs';
import * as db from './db.js';

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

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

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('./public'));
app.use('/uploads', express.static('./uploads'));

app.get('/', async (req, res) => {
  try {
    const result = await db.findAllSubjects();
    console.log('Subject list retrieved and sent');
    res.render('subjectList', { errorMessage: '', subjects: result[0] });
  } catch (err) {
    console.log(`Selection failed: ${err.message}`);
    res.render('subjectList', { errorMessage: 'Selection failed when retrieving subjects data' });
  }
});

app.get('/newSubject', async (req, res) => {
  try {
    const result = await db.getAllUsers();
    console.log('User list retrieved and new subject page sent');
    res.render('newSubject', { errorMessage: '', users: result[0] });
  } catch (err) {
    console.log(`Error while getting users: ${err.message}`);
    res.render('newSubject', { errorMessage: 'Server error while getting users' });
  }
});

app.get('/subjects/:subjectCode', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    res.status(400).send('Error while requesting problems data');
  }
  try {
    const result = await db.getProblems(subjectCode);
    console.log('Problems for given subject retrieved and page sent');
    res.render('problemList', { errorMessage: '', subjectCode, problems: result[0] });
  } catch (err) {
    console.log(`Error while getting problems: ${err.message}`);
    res.render('problemList', { subjectCode, errorMessage: 'Server error while getting problems' });
  }
});

app.post('/api/subjects', async (req, res) => {
  const code = req.body.code;
  const description = req.body.description;
  const username = req.body.username;
  if (!code || !description || !username) {
    return res.status(400).json({ error: 'Incorrect request data' });
  }
  try {
    const result = await db.getUserByUsername(username);
    if (!result[0]) {
      res.status(500).send('Server error while creating subject');
    }
    try {
      await db.insertSubject(code, result[0][0].id, description);
      console.log(`New subject created successfully: ${code}`);
      res.status(200).json({});
    } catch (err2) {
      console.log(`Insert failed: ${err2.message}`);
      res.status(500).json({ error: 'Error while creating subject' });
    }
  } catch (err) {
    console.log(`Error while getting user id: ${err.message}`);
    res.status(500).send('Server error while creating subject');
  }
});

app.post('/api/delete_subject', async (req, res) => {
  const code = req.body.code;
  if (!code) {
    res.status(400).json({ error: 'Subject code cannot be empty' });
    return;
  }
  try {
    const result = await db.getFileNamesForProblemDescriptions(code);
    result[0].forEach((file) => deleteFile(file.file_name));
    try {
      await db.deleteProblems(code);
      console.log(`Problems deleted successfully for subject: ${code}`);
      try {
        await db.deleteSubject(code);
        console.log(`Subject deleted successfully: ${code}`);
        res.status(200).json({});
      } catch (err3) {
        console.log(`Delete failed: ${err3.message}`);
        res.status(404).json({ error: 'Subject with this code does not exists' });
      }
    } catch (err2) {
      console.log(`Deleting problems failed: ${err2.message}`);
      res.status(500).json({ error: 'Server error while deleting related problems' });
    }
  } catch (err) {
    console.log(`File_name selection failed: ${err.message}`);
    res.status(500).json({ error: 'Server error while deleting related problem files' });
  }
});

app.post('/api/problems', multerUpload.single('problemDescription'), async (req, res) => {
  const code = req.body.code;
  const problemShortDescription = req.body.problemShortDescription;
  const problemDeadline = req.body.deadline;
  const fileHandler = req.file;
  if (!code || !problemDeadline || !problemShortDescription || !fileHandler) {
    return res.status(404).json({ error: 'Incorrect request data' });
  }
  try {
    await db.insertProblem(problemShortDescription, problemDeadline, fileHandler.filename, code);
    console.log(`Problem added successfully to ${code}`);
    res.status(200).json({});
  } catch (err) {
    console.log(`Problem insert failed: ${err.message}`);
    res.status(500).json({ error: 'Could not insert the problem' });
  }
});

app.use((err, req, res, next) => {
  console.log(`Error: ${err.message}`);
  res.status(400).json({ error: err.message });
  next();
});

app.listen(8080, () => {
  console.log('Server listening...');
});
