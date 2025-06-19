import express from 'express';
import * as db from './db.js';

const router = new express.Router();

router.get('/', async (req, res) => {
  const user = req.user;
  let username = '';
  let role = '';
  if (user) {
    username = user.username;
    role = user.role;
  }
  try {
    if (role === 'student') {
      const result = await db.findStudentSubjects(user.id);
      console.log('Subject list for student retrieved and sent');
      res.render('subjectList', { errorMessage: '', subjects: result[0], username, role });
    } else {
      const result = await db.findAllSubjects();
      console.log('Subject list retrieved and sent');
      res.render('subjectList', { errorMessage: '', subjects: result[0], username, role });
    }
  } catch (err) {
    console.log(`Selection failed: ${err.message}`);
    res.render('subjectList', { errorMessage: 'Selection failed when retrieving subjects data', username, role });
  }
});

router.get('/login', (req, res) => {
  const user = req.user;
  let username = '';
  let role = '';
  if (user) {
    username = user.username;
    role = user.role;
  }
  res.render('login', { username, role });
});

router.get('/register', (req, res) => {
  const user = req.user;
  let username = '';
  let role = '';
  if (user) {
    username = user.username;
    role = user.role;
  }
  res.render('register', { username, role });
});

router.get('/newSubject', (req, res) => {
  const user = req.user;
  let username = '';
  let role = '';
  if (user) {
    username = user.username;
    role = user.role;
  }
  res.render('newSubject', { errorMessage: '', username, role });
});

router.get('/userList', async (req, res) => {
  const user = req.user;
  let username = '';
  let role = '';
  if (user) {
    username = user.username;
    role = user.role;
  }
  if (user && user.role === 'teacher') {
    try {
      const result = await db.getAllUsers();
      console.log(result[0]);
      res.render('userList', { errorMessage: '', users: result[0], username, role });
    } catch (err) {
      console.log(`Error while getting users: ${err.message}`);
      res.render('userList', { errorMessage: 'Server error while getting users', username, role });
    }
  } else {
    res.render('userList', { errorMessage: 'You are not authorized to view this page', username, role });
  }
});

router.get('/invites', async (req, res) => {
  const user = req.user;
  let username = '';
  let role = '';
  if (user) {
    username = user.username;
    role = user.role;
  }
  if (role === 'student') {
    try {
      const result = await db.getInvites(user.id);
      res.render('invites', { errorMessage: '', invites: result[0], username, role });
    } catch (err) {
      console.log(`Error while getting invites: ${err.message}`);
      res.render('invites', { errorMessage: 'Server error while getting invites', username, role });
    }
  } else {
    res.render('invites', { errorMessage: 'You are not authorized to view this page', username, role });
  }
});

router.get('/subjects/:subjectCode', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    res.status(400).send('Error while requesting problems data');
  }
  const user = req.user;
  const username = user ? user.username : '';
  const userId = user ? user.id : 0;
  const role = user ? user.role : '';
  try {
    let grade = '-';
    if (role === 'student') {
      const result = await db.getStudentFinalGrade(userId, subjectCode);
      grade = result[0][0].grade;
    }
    const result =
      role === 'student' ? await db.getStudentProblems(subjectCode, userId) : await db.getProblems(subjectCode);
    const ownerResult = await db.getOwner(subjectCode);
    let isOwner = false;
    let subjectDescription = '';
    if (ownerResult[0][0].user_id === userId) {
      isOwner = true;
      const subjectResult = await db.getSubjectDescription(subjectCode);
      subjectDescription = subjectResult[0][0].description;
    }
    console.log('Problems for given subject retrieved and page sent');
    res.render('problemList', {
      errorMessage: '',
      subjectCode,
      problems: result[0],
      grade,
      username,
      isOwner,
      role,
      subjectDescription,
    });
  } catch (err) {
    console.log(`Error while getting problems: ${err.message}`);
    res.render('problemList', {
      subjectCode,
      errorMessage: 'Server error while getting problems',
      username,
      isOwner: false,
      role,
    });
  }
});

router.get('/subjects/:subjectCode/students', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    return res.status(400).send('Incorrect request data');
  }
  const user = req.user;
  if (!user) {
    return res.status(401).send('You are not authorized to see this page');
  }
  const username = user.username;
  const userId = user.id;
  const role = user.role;
  try {
    const ownerResult = await db.getOwner(subjectCode);
    if (ownerResult[0][0].user_id === userId) {
      const students = await db.getSubjectStudents(subjectCode);
      const otherStudents = await db.getOtherStudents(subjectCode);
      const pendingInvites = await db.getPendingInvites(subjectCode);
      return res.render('students', {
        errorMessage: '',
        subjectCode,
        participants: students[0],
        students: otherStudents[0],
        pendingInvites: pendingInvites[0],
        username,
        role,
      });
    }
    return res.status(403).send('You are not authorized to see this page');
  } catch (err) {
    console.log(`Error while getting students: ${err.message}`);
    return res.render('students', {
      subjectCode,
      errorMessage: 'Server error while getting students',
      username,
      role,
    });
  }
});

router.get('/subjects/:subjectCode/grades', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    return res.status(400).send('Incorrect request data');
  }
  const user = req.user;
  if (!user) {
    return res.status(401).send('You are not authorized to see this page');
  }
  const username = user.username;
  const userId = user.id;
  const role = user.role;
  try {
    const ownerResult = await db.getOwner(subjectCode);
    if (ownerResult[0][0].user_id === userId) {
      const problems = await db.getProblems(subjectCode);
      const studentGrades = await db.getStudentFinalGrades(subjectCode);
      return res.render('grades', {
        errorMessage: '',
        subjectCode,
        problems: problems[0],
        studentGrades: studentGrades[0],
        username,
        role,
      });
    }
    return res.status(403).send('You are not authorized to see this page');
  } catch (err) {
    console.log(`Error while getting students: ${err.message}`);
    return res.render('grades', {
      subjectCode,
      errorMessage: 'Server error while getting student grades or problems',
      username,
      role,
    });
  }
});

router.get('/subjects/:subjectCode/grades/:problemId', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  const problemId = req.params.problemId;
  if (!subjectCode || !problemId) {
    return res.status(400).send('Incorrect request data');
  }
  const user = req.user;
  if (!user) {
    return res.status(401).send('You are not authorized to see this page');
  }
  const username = user.username;
  const userId = user.id;
  const role = user.role;
  try {
    const ownerResult = await db.getOwner(subjectCode);
    if (ownerResult[0][0].user_id === userId) {
      const result = await db.getProblem(subjectCode, problemId);
      if (result[0].length === 0) {
        return res.status(404).send('Problem requested does not exist');
      }
      const grades = await db.getStudentGrades(problemId);
      return res.render('problemGrades', {
        errorMessage: '',
        subjectCode,
        problem: result[0][0],
        grades: grades[0],
        username,
        role,
      });
    }
    return res.status(403).send('You are not authorized to see this page');
  } catch (err) {
    console.log(`Error while getting students: ${err.message}`);
    return res.render('problemGrades', {
      subjectCode,
      errorMessage: 'Server error while getting student grades or problem details',
      username,
      role,
    });
  }
});

export default router;
