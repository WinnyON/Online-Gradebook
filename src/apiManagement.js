import express from 'express';
import * as db from './db.js';

const router = new express.Router();

router.post('/teachers', async (req, res) => {
  const username = req.body.username;
  if (!username) {
    return res.status(400).json({ error: 'You need to provide a username' });
  }
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to modify roles' });
  }
  if (!req.user.role === 'teacher') {
    return res.status(403).json({ error: 'You do not have permission to modify roles' });
  }
  try {
    await db.changeRole(username);
    console.log(`User ${username} added to teachers by ${req.user.username}`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while adding teacher: ${err}`);
    return res.status(500).json({ error: 'Server error while adding teacher' });
  }
});

// subjects/subjectCode/invite
router.post('/inviteStudent', async (req, res) => {
  const username = req.body.username;
  const subjectCode = req.body.subjectCode;
  if (!username || !subjectCode) {
    return res.status(400).json({ error: 'You need to provide a username and a subject code' });
  }
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to send an invite' });
  }
  if (!req.user.role === 'teacher') {
    return res.status(403).json({ error: 'You do not have permission to send invite' });
  }
  try {
    const resultCheck = await db.checkSubject(subjectCode, req.user.id);
    if (resultCheck[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to modify the participants' });
    }
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    const studentId = await db.getUserIdByUsername(username);
    await db.inviteStudent(studentId[0][0].id, subjectCode);
    console.log(`User ${username} invited to ${subjectCode} subject as a student`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while inviting student to subject: ${err}`);
    return res.status(500).json({ error: 'Server error while inviting student to subject' });
  }
});

// delete
// subjects/subjc/invite
router.post('/revokeInvite', async (req, res) => {
  const username = req.body.username;
  const subjectCode = req.body.subjectCode;
  if (!username || !subjectCode) {
    return res.status(400).json({ error: 'You need to provide a username and a subject code' });
  }
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to revoke an invite' });
  }
  if (!req.user.role === 'teacher') {
    return res.status(403).json({ error: 'You do not have permission to revoke an invite' });
  }
  try {
    const resultCheck = await db.checkSubject(subjectCode, req.user.id);
    if (resultCheck[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to modify the participants' });
    }
    const studentId = await db.getUserIdByUsername(username);
    await db.revokeInvite(studentId[0][0].id, subjectCode);
    console.log(`Students's invite ${username} to ${subjectCode} subject is revoked`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while revoking invite to subject: ${err}`);
    return res.status(500).json({ error: 'Server error while revoking invite' });
  }
});

// subjects/sc/students
// delete
router.post('/removeStudent', async (req, res) => {
  const username = req.body.username;
  const subjectCode = req.body.subjectCode;
  if (!username || !subjectCode) {
    return res.status(400).json({ error: 'You need to provide a username and a subject code' });
  }
  if (!req.user) {
    return res.status(401).json({ error: 'You need to log in first to remove a student from subject' });
  }
  if (!req.user.role === 'teacher') {
    return res.status(403).json({ error: 'You do not have permission to remove a student from subject' });
  }
  try {
    const resultCheck = await db.checkSubject(subjectCode, req.user.id);
    if (resultCheck[0].length === 0) {
      return res.status(401).json({ error: 'You are not authorized to modify the participants' });
    }
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    const studentId = await db.getUserIdByUsername(username);
    await db.removeStudentFromSubject(studentId[0][0].id, subjectCode);
    console.log(`Student ${username} was removed from ${subjectCode} subject`);
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while removing student from subject: ${err}`);
    return res.status(500).json({ error: 'Server error while removing student from subject' });
  }
});

// subjects/sc/studentInvites
router.post('/invites', async (req, res) => {
  const { subjectCode, response } = req.body;
  if (!subjectCode) {
    return res.status(400).json({ error: 'Subject code cannot be empty!' });
  }
  const user = req.user;
  if (!user) {
    return res.status(401).json({ error: 'You need to log in first to accept an invite!' });
  }
  if (user.role !== 'student') {
    return res.status(403).json({ error: 'You are not authorized to accept an invite!' });
  }
  try {
    const result = await db.revokeInvite(user.id, subjectCode);
    if (result[0].affectedRows === 0) {
      return res.status(400).json({ error: 'You were not invited to this subject!' });
    }
    const closedResult = await db.isSubjectClosed(subjectCode);
    if (closedResult[0][0].closed === 1) {
      return res.status(400).json({ error: 'Subject is already closed!' });
    }
    if (response === 1) {
      // if they accepted the invite
      await db.addStudentToSubject(subjectCode, user.id);
      const problems = await db.getProblems(subjectCode);
      problems[0].forEach(async (problem) => {
        try {
          await db.addProblemGrade(problem.id, user.id);
        } catch (err) {
          console.log(`Error when inserting empty grades: ${err}`);
        }
      });
    }
    return res.status(200).json({});
  } catch (err) {
    console.log(`Error while modifying invite status: ${err.message}`);
    return res.status(500).json({ error: 'Server error while modifying invite status.' });
  }
});

export default router;
