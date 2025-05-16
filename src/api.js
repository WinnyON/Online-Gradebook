import express from 'express';
import * as db from './db.js';
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import { existsSync, mkdirSync, unlink } from 'fs';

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
    res.status(400).json({ error: "Subject code doesn't exist!" });
  }
  try {
    const result = await db.getSubjectDescription(subjectCode);
    console.log('Subject description retrieved and sent');
    res.status(200).json(result[0][0]);
  } catch (err) {
    console.log(`Error while getting subject description: ${err.message}`);
    res.status(400).json({ error: 'Error while getting subject description' });
  }
});

router.post('/subjects', async (req, res) => {
  const code = req.body.code;
  const description = req.body.description;
  const username = req.body.username;
  if (!code || !description || !username) {
    return res.status(400).json({ error: 'Incorrect request data' });
  }
  try {
    const result = await db.getUserByUsername(username);
    if (!result[0]) {
      return res.status(500).send('Server error while creating subject');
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

router.delete('/delete_problem/:id', async (req, res) => {
  const id = req.params.id;
  if (!id) {
    res.status(400).json({ error: "Problem id doesn't exist!" });
  }
  try {
    const result = await db.getFileNameForProblem(id);
    deleteFile(result[0][0].file_name);
    await db.deleteProblemById(id);
    console.log(`Problem deleted succesfully: ${id}`);
    res.status(200).json({});
  } catch (err) {
    console.log(`Error while deleting subject: ${err.message}`);
    res.status(400).json({ error: 'Error while deleting problem' });
  }
});

router.post('/problems', multerUpload.single('problemDescription'), async (req, res) => {
  const code = req.body.code;
  const problemShortDescription = req.body.problemShortDescription;
  const problemDeadline = req.body.deadline;
  const fileHandler = req.file;
  if (!code || !problemDeadline || !problemShortDescription || !fileHandler) {
    return res.status(404).json({ error: 'Incorrect request data' });
  }
  try {
    const result = await db.insertProblem(problemShortDescription, problemDeadline, fileHandler.filename, code);
    console.log(`Problem added successfully to ${code}`);
    return res.status(200).json({ id: result[0].insertId, fileName: fileHandler.filename });
  } catch (err) {
    console.log(`Problem insert failed: ${err.message}`);
    return res.status(500).json({ error: 'Could not insert the problem' });
  }
});

export default router;
