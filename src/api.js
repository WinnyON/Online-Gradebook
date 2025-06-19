import express from 'express';
import * as db from './db.js';
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import { existsSync, mkdirSync, unlink } from 'fs';

const router = new express.Router();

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

// subjects/subjectCode/description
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

// subjects/subjectCode
router.put('/subject_description/:subjectCode', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  const description = req.body.description;
  if (!subjectCode || !description) {
    res.status(404).json({ error: 'The subject code or description is empty!' });
  }
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'You need to log in first!' });
  }
  try {
    const result = await db.getOwner(subjectCode);
    if (result[0][0].user_id !== user.id) {
      res.status(403).json({ error: 'You are not authorized!' });
    }
    await db.setSubjectDescription(subjectCode, description);
    console.log(`Subject description updated for ${subjectCode}`);
    res.status(200).json({});
  } catch (err) {
    console.log(`Error while updating subject description: ${err.message}`);
    res.status(500).json({ error: 'Error while updating subject description' });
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

// subjects/subjectCode
// router.delete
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

router.delete('/problems/:problemId', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to delete a problem' });
  }
  const id = req.params.problemId;
  const userId = req.user.id;
  if (!id) {
    return res.status(400).json({ error: "Problem id doesn't exist!" });
  }
  try {
    const checkResult = await db.checkProblem(id, userId);
    if (checkResult[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to delete this problem' });
    }
    const subjectCode = checkResult[0][0].subject_code;
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    const result = await db.getFileNameForProblem(id);
    deleteFile(result[0][0].file_name);
    await db.deleteProblemById(id);
    console.log(`Problem deleted succesfully: ${id}`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while deleting problem: ${err.message}`);
    return res.status(500).json({ error: 'Error while deleting problem' });
  }
});

router.put('/problems/:problemId', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to delete a problem' });
  }
  const shortDescription = req.body.shortDescription;
  const deadline = req.body.deadline;
  if (!shortDescription || !deadline) {
    return res.status(400).json({ error: 'Short description and deadline cannot be empty!' });
  }
  const id = req.params.problemId;
  const userId = req.user.id;
  if (!id) {
    return res.status(400).json({ error: "Problem id doesn't exist!" });
  }
  try {
    const checkResult = await db.checkProblem(id, userId);
    if (checkResult[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to update this problem' });
    }
    const subjectCode = checkResult[0][0].subject_code;
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    await db.updateProblem(id, shortDescription, deadline);
    console.log(`Problem updated succesfully: ${id}`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while updating problem: ${err.message}`);
    return res.status(500).json({ error: 'Error while updating problem' });
  }
});

router.post('/problems', multerUpload.single('problemDescription'), async (req, res) => {
  if (!req.user) {
    return res.status(403).json({ error: 'You need to log in first to delete a problem' });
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
      return res.status(403).json({ error: 'You are not authorized to edit this subject' });
    }
    const closedResult = await db.isSubjectClosed(code);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    const result = await db.insertProblem(problemShortDescription, problemDeadline, fileHandler.filename, code);
    const problemId = result[0].insertId;
    const students = await db.getSubjectStudents(code);
    students[0].forEach(async (student) => {
      try {
        await db.addProblemGrade(problemId, student.student_id);
      } catch (err) {
        console.log(`Error when inserting empty grades: ${err}`);
      }
    });
    console.log(`Problem added successfully to ${code}`);
    return res.status(200).json({ id: problemId, fileName: fileHandler.filename });
  } catch (err) {
    console.log(`Problem insert failed: ${err.message}`);
    return res.status(500).json({ error: 'Could not insert the problem' });
  }
});

// problems/problemId/grades
router.post('/problemGrades', async (req, res) => {
  const { problemId, weight, studentGrades } = req.body;
  if (!problemId || !weight || !studentGrades) {
    return res.status(400).json({ error: 'Problem id, weight or student grade list is empty!' });
  }
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to modify grades!' });
  }
  const userId = req.user.id;
  try {
    const checkResult = await db.checkProblem(problemId, userId);
    if (checkResult[0].length === 0) {
      return res.status(403).json({ error: 'You are not authorized to modify grades for this problem!' });
    }
    const subjectCode = checkResult[0][0].subject_code;
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    await db.updateProblemWeight(problemId, weight);
    studentGrades.forEach(async (student) => {
      try {
        const studentId = await db.getUserIdByUsername(student.username);
        await db.updateProblemGrade(problemId, studentId[0][0].id, student.grade);
      } catch (err) {
        console.log(`Error while updating grades: ${err.message}`);
      }
    });
    console.log(`Problem ${problemId} weight and grades modified successfully!`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while modifying grades: ${err.message}`);
    return res.status(500).json({ error: 'Error while modifying grades' });
  }
});

// problems/problemId/statistics
router.get('/statistics', async (req, res) => {
  const problemId = req.query.problemId;
  const subjectCode = req.query.subjectCode;
  if ((!problemId && !subjectCode) || (problemId && subjectCode)) {
    return res.status(400).json({ error: 'You need to provide a problem id or a subject code' });
  }
  const user = req.user;
  if (!user) {
    return res.status(401).json({ error: 'You need to log in first to access statistics!' });
  }
  if (user.role !== 'student') {
    return res.status(403).json({ error: 'You are not authorized to access the statistics!' });
  }
  try {
    if (problemId) {
      const maxGrade = await db.getProblemMaxGrade(problemId);
      const minGrade = await db.getProblemMinGrade(problemId);
      const avgGrade = await db.getProblemAvgGrade(problemId);
      const data = { max: maxGrade[0][0].maximum, min: minGrade[0][0].minimum, avg: avgGrade[0][0].average };
      return res.status(200).json(data);
    }
    const maxGrade = await db.getSubjectMaxGrade(subjectCode);
    const minGrade = await db.getSubjectMinGrade(subjectCode);
    const avgGrade = await db.getSubjectAvgGrade(subjectCode);
    const data = { max: maxGrade[0][0].maximum, min: minGrade[0][0].minimum, avg: avgGrade[0][0].average };
    return res.status(200).json(data);
  } catch (err) {
    console.log(`Error while getting grade data: ${err.message}`);
    return res.status(500).json({ error: 'Server error while getting grades data.' });
  }
});

// subjects/subjectCode/close
router.post('/closeSubject', async (req, res) => {
  const subjectCode = req.body.subjectCode;
  if (!subjectCode) {
    return res.status(400).json({ error: 'You need to provide a subject code' });
  }
  const user = req.user;
  if (!user) {
    return res.status(401).json({ error: 'You need to log in first to be able to close a subject!' });
  }
  if (user.role !== 'teacher') {
    return res.status(403).json({ error: 'You are not authorized to close a subject' });
  }
  try {
    const result = await db.getOwner(subjectCode);
    if (result[0][0].user_id !== user.id) {
      return res.status(403).json({ error: 'You are not authorized to close this subject' });
    }
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    const students = await db.getSubjectStudents(subjectCode);
    students[0].forEach(async (student) => {
      const grade = await db.calculateStudentFinalGrade(student.student_id, subjectCode);
      await db.updateFinalGrade(
        student.student_id,
        subjectCode,
        Math.min(10, Math.round(grade[0][0].final_grade / 100)),
      );
    });
    await db.closeSubject(subjectCode);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while calculating final grades and closing the subject: ${err.message}`);
    return res.status(500).json({ error: 'There was an error with the server when closing the subject' });
  }
});

export default router;
