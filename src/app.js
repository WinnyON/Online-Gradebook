import express from 'express';
import { existsSync, mkdirSync, unlink } from 'fs';
import cors from 'cors';
import bodyParser from 'body-parser';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import mysql from 'mysql2';
import ejs from 'ejs';

const pool = mysql.createPool({
  connectionLimit: 10,
  database: 'naplo',
  host: 'localhost',
  port: 3306,
  user: 'samuel',
  password: 'my3sql',
});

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

app.get('/', (req, res) => {
  const queryString =
    'SELECT subjects.id, username, description FROM subjects JOIN users ON subjects.user_id = users.id';
  pool.query(queryString, (err, result) => {
    if (err) {
      console.log(`Selection failed: ${err.message}`);
      res.render('subjectList', { errorMessage: 'Selection failed when retrieving subjects data' });
    } else {
      console.log('Subject list retrieved and sent');
      res.render('subjectList', { errorMessage: '', subjects: result });
    }
  });
});

app.get('/newSubject', (req, res) => {
  const queryString = 'SELECT username FROM users';
  pool.query(queryString, (err, result) => {
    if (err) {
      console.log(`Error while getting users: ${err.message}`);
      res.render('newSubject', { errorMessage: 'Server error while getting users' });
    } else {
      console.log('User list retrieved and new subject page sent');
      res.render('newSubject', { errorMessage: '', users: result });
    }
  });
});

app.get('/subjects/:subjectCode', (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    res.status(400).send('Error while requesting problems data');
  }
  const queryString = 'SELECT id, short_description, deadline, file_name FROM problems WHERE subject_code=?';
  pool.query(queryString, [subjectCode], (err, result) => {
    if (err) {
      console.log(`Error while getting problems: ${err.message}`);
      res.render('problemList', { subjectCode, errorMessage: 'Server error while getting problems' });
    } else {
      console.log('Problems for given subject retrieved and page sent');
      res.render('problemList', { errorMessage: '', subjectCode, problems: result });
    }
  });
});

app.post('/api/subjects', (req, res) => {
  const code = req.body.code;
  const description = req.body.description;
  const username = req.body.username;
  if (!code || !description || !username) {
    return res.status(400).json({ error: 'Incorrect request data' });
  }

  let queryString = 'SELECT id FROM users WHERE username=?';
  pool.query(queryString, [username], (err, result) => {
    if (err) {
      console.log(`Error while getting user id: ${err.message}`);
      res.status(500).send('Server error while creating subject');
    } else {
      if (!result) {
        res.status(500).send('Server error while creating subject');
      }
      queryString = 'INSERT INTO subjects VALUES (?, ?, ?)';
      const values = [code, result[0].id, description];
      pool.query(queryString, values, (err2) => {
        if (err2) {
          console.log(`Insert failed: ${err2.message}`);
          res.status(500).json({ error: 'Error while creating subject' });
        } else {
          console.log(`New subject created successfully: ${code}`);
          res.status(200).json({});
        }
      });
    }
  });
});

app.post('/api/delete_subject', (req, res) => {
  const code = req.body.code;
  if (!code) {
    res.status(400).json({ error: 'Subject code cannot be empty' });
    return;
  }
  const values = [code];
  let queryString = 'SELECT file_name FROM problems WHERE subject_code=?';
  pool.query(queryString, values, (err, result) => {
    if (err) {
      console.log(`File_name selection failed: ${err.message}`);
      res.status(500).json({ error: 'Server error while deleting related problem files' });
    } else {
      result.forEach((file) => deleteFile(file.file_name));
      queryString = 'DELETE FROM problems WHERE subject_code=?';
      pool.query(queryString, values, (err2) => {
        if (err2) {
          console.log(`Deleting problems failed: ${err2.message}`);
          res.status(500).json({ error: 'Server error while deleting related problems' });
        } else {
          console.log(`Problems deleted successfully for subject: ${code}`);
          queryString = 'DELETE FROM subjects WHERE id = ?';
          pool.query(queryString, values, (err3) => {
            if (err3) {
              console.log(`Delete failed: ${err3.message}`);
              res.status(404).json({ error: 'Subject with this code does not exists' });
            } else {
              console.log(`Subject deleted successfully: ${code}`);
              res.status(200).json({});
            }
          });
        }
      });
    }
  });
});

app.post('/api/problems', multerUpload.single('problemDescription'), (req, res) => {
  const code = req.body.code;
  const problemShortDescription = req.body.problemShortDescription;
  const problemDeadline = req.body.deadline;
  const fileHandler = req.file;
  if (!code || !problemDeadline || !problemShortDescription || !fileHandler) {
    return res.status(404).json({ error: 'Incorrect request data' });
  }

  const queryString = 'INSERT INTO problems(short_description, deadline, file_name, subject_code) VALUES (?, ?, ?, ?)';
  const values = [problemShortDescription, problemDeadline, fileHandler.filename, code];
  pool.query(queryString, values, (err) => {
    if (err) {
      console.log(`Problem insert failed: ${err.message}`);
      res.status(500).json({ error: 'Could not insert the problem' });
    } else {
      console.log(`Problem added successfully to ${code}`);
      res.status(200).json({});
    }
  });
});

app.use((err, req, res, next) => {
  console.log(`Error: ${err.message}`);
  res.status(400).json({ error: err.message });
  next();
});

app.listen(8080, () => {
  console.log('Server listening...');
});
