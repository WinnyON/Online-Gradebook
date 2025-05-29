import express from 'express';
import * as db from './db.js';

// eslint-disable-next-line new-cap
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await db.findAllSubjects();
    console.log('Subject list retrieved and sent');
    const user = req.user;
    let username = '';
    if (user) {
      username = user.username;
    }
    res.render('subjectList', { errorMessage: '', subjects: result[0], username });
  } catch (err) {
    console.log(`Selection failed: ${err.message}`);
    res.render('subjectList', { errorMessage: 'Selection failed when retrieving subjects data' });
  }
});

router.get('/login', async (req, res) => {
  try {
    const user = req.user;
    let username = '';
    if (user) {
      username = user.username;
    }
    res.render('login', { username });
  } catch (err) {
    console.log(`Selection failed: ${err.message}`);
    res.render('login', {});
  }
});

router.get('/register', async (req, res) => {
  try {
    const user = req.user;
    let username = '';
    if (user) {
      username = user.username;
    }
    res.render('register', { username });
  } catch (err) {
    console.log(`Selection failed: ${err.message}`);
    res.render('register', {});
  }
});

router.get('/newSubject', async (req, res) => {
  try {
    const result = await db.getAllUsers();
    console.log('User list retrieved and new subject page sent');
    const user = req.user;
    let username = '';
    if (user) {
      username = user.username;
    }
    res.render('newSubject', { errorMessage: '', users: result[0], username });
  } catch (err) {
    console.log(`Error while getting users: ${err.message}`);
    const user = req.user;
    let username = '';
    if (user) {
      username = user.username;
    }
    res.render('newSubject', { errorMessage: 'Server error while getting users', username });
  }
});

router.get('/subjects/:subjectCode', async (req, res) => {
  const subjectCode = req.params.subjectCode;
  if (!subjectCode) {
    res.status(400).send('Error while requesting problems data');
  }
  try {
    const result = await db.getProblems(subjectCode);
    console.log('Problems for given subject retrieved and page sent');
    const user = req.user;
    let username = '';
    let userId = 0;
    if (user) {
      username = user.username;
      userId = user.id;
    }
    const ownerResult = await db.getOwner(subjectCode);
    let isOwner = false;
    if (ownerResult[0][0].user_id === userId) {
      isOwner = true;
    }
    res.render('problemList', {
      errorMessage: '',
      subjectCode,
      problems: result[0],
      username,
      isOwner,
    });
  } catch (err) {
    console.log(`Error while getting problems: ${err.message}`);
    const user = req.user;
    let username = '';
    if (user) {
      username = user.username;
    }
    res.render('problemList', {
      subjectCode,
      errorMessage: 'Server error while getting problems',
      username,
      isOwner: false,
    });
  }
});

export default router;
