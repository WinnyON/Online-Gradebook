import express from 'express';
import { existsSync, mkdirSync, writeFileSync, readFileSync, unlink } from 'fs';
import cors from 'cors';
import bodyParser from 'body-parser';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';

const app = express();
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

function checkDirectories() {
  if (!existsSync('data')) mkdirSync('data');
  if (!existsSync('uploads')) mkdirSync('uploads');
  if (!existsSync('data/subjects.json')) {
    writeFileSync('data/subjects.json', '[]');
  }
  if (!existsSync('data/problems.json')) {
    writeFileSync('data/problems.json', '[]');
  }
}

function loadSubjects() {
  checkDirectories();
  const data = readFileSync('data/subjects.json', 'utf8');
  return JSON.parse(data);
}

function saveSubjects(subjects) {
  writeFileSync('data/subjects.json', JSON.stringify(subjects, null, 2));
}

function loadProblems() {
  checkDirectories();
  const data = readFileSync('data/problems.json', 'utf8');
  return JSON.parse(data);
}

function saveProblems(problems) {
  writeFileSync('data/problems.json', JSON.stringify(problems, null, 2));
}

function deleteFile(fileName) {
  const filePath = path.join(process.cwd(), 'uploads', fileName);
  console.log(filePath);
  unlink(filePath, (err) => {
    if (err) {
      console.error('Error deleting file:', err);
    }
  });
}

function deleteProblemByCode(subjectCode) {
  let problems = loadProblems();
  problems = problems.filter((problem) => {
    if (problem.subjectCode !== subjectCode) {
      return true;
    }
    deleteFile(problem.fileName);
    return false;
  });
  saveProblems(problems);
}

function deleteSubjectByCode(subjects, subjectCode) {
  deleteProblemByCode(subjectCode);
  return subjects.filter((subject) => subject.code !== subjectCode);
}

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('./public'));

app.post('/api/subjects', (req, res) => {
  const code = req.body.code;
  const description = req.body.description;
  if (!code || !description) {
    return res.status(400).json({ error: 'Incorrect request data' });
  }
  const subjects = loadSubjects();

  if (subjects.some((subject) => subject.code === code)) {
    return res.status(400).json({ error: 'Subject with this code already exists' });
  }
  const newSubject = {
    code,
    description,
    problems: [],
  };
  subjects.push(newSubject);
  saveSubjects(subjects);
  console.log(`New subject created: ${code}`);
  return res.status(201).json({});
});

app.post('/api/delete_subject', (req, res) => {
  const code = req.body.code;
  let subjects = loadSubjects();
  if (subjects.some((subject) => subject.code === code)) {
    subjects = deleteSubjectByCode(subjects, code);
    saveSubjects(subjects);
  } else {
    return res.status(404).json({ error: 'Subject with this code does not exists' });
  }
  console.log(`Subject deleted: ${code}`);
  return res.status(200).json({});
});

app.post('/api/problems', multerUpload.single('problemDescription'), (req, res) => {
  const code = req.body.code;
  const problemShortDescription = req.body.problemShortDescription;
  const problemDeadline = req.body.deadline;
  const fileHandler = req.file;
  if (!code || !problemDeadline || !problemShortDescription || !fileHandler) {
    return res.status(404).json({ error: 'Incorrect request data' });
  }
  const subjects = loadSubjects();
  const problems = loadProblems();
  if (subjects.some((subject) => subject.code === code)) {
    const newProblem = {
      subjectCode: code,
      shortDescription: problemShortDescription,
      deadline: problemDeadline,
      fileName: fileHandler.filename,
    };
    problems.push(newProblem);
    saveProblems(problems);
    console.log(`New problem created for "${code}" subject`);
  } else {
    return res.status(404).json({ error: 'Subject with this code does not exists' });
  }
  return res.status(200).json({});
});

app.use((err, req, res, next) => {
  console.log(`Error: ${err.message}`);
  res.status(400).json({ error: err.message });
  next();
});

app.listen(8080, () => {
  console.log('Server listening...');
});
