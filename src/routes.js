import express from 'express';
import * as db from './db.js';

// eslint-disable-next-line new-cap
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await db.findAllSubjects();
    console.log('Subject list retrieved and sent');
    res.render('subjectList', { errorMessage: '', subjects: result[0] });
  } catch (err) {
    console.log(`Selection failed: ${err.message}`);
    res.render('subjectList', { errorMessage: 'Selection failed when retrieving subjects data' });
  }
});

router.get('/newSubject', async (req, res) => {
  try {
    const result = await db.getAllUsers();
    console.log('User list retrieved and new subject page sent');
    res.render('newSubject', { errorMessage: '', users: result[0] });
  } catch (err) {
    console.log(`Error while getting users: ${err.message}`);
    res.render('newSubject', { errorMessage: 'Server error while getting users' });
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
    res.render('problemList', { errorMessage: '', subjectCode, problems: result[0] });
  } catch (err) {
    console.log(`Error while getting problems: ${err.message}`);
    res.render('problemList', { subjectCode, errorMessage: 'Server error while getting problems' });
  }
});

export default router;
