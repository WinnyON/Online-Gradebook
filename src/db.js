import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  connectionLimit: 10,
  database: 'naplo',
  host: 'localhost',
  port: 3306,
  user: 'samuel',
  password: 'my3sql',
});

function findAllSubjects() {
  const queryString =
    'SELECT subjects.id, username, description FROM subjects JOIN users ON subjects.user_id = users.id';
  return pool.query(queryString);
}

function findStudentSubjects(studentId) {
  const queryString =
    'SELECT subjects.id, username, description FROM subjects JOIN users ON subjects.user_id = users.id JOIN subject_students ON subject_code=subjects.id WHERE student_id=?';
  return pool.query(queryString, [studentId]);
}

function getAllUsernames() {
  const queryString = 'SELECT username FROM users';
  return pool.query(queryString);
}

function getAllUsers() {
  const queryString = 'SELECT username, full_name, role FROM users';
  return pool.query(queryString);
}

function getProblems(subjectCode) {
  const queryString = 'SELECT id, short_description, deadline, file_name FROM problems WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function getStudentProblems(subjectCode, studentId) {
  const queryString =
    'SELECT id, short_description, deadline, file_name, grade, weight FROM problems JOIN grades ON problem_id = id WHERE subject_code=? AND student_id=?';
  return pool.query(queryString, [subjectCode, studentId]);
}

function removeStudentGrade(studentId, problemId) {
  const queryString = 'DELETE FROM grades WHERE student_id=?, problem_id=?';
  return pool.query(queryString, [studentId, problemId]);
}

function getSubjectDescription(subjectCode) {
  const queryString = 'SELECT description FROM subjects WHERE id=?';
  return pool.query(queryString, [subjectCode]);
}

function setSubjectDescription(subjectCode, description) {
  const queryString = 'UPDATE subjects SET description=? WHERE id=?';
  return pool.query(queryString, [description, subjectCode]);
}

function getUserIdByUsername(username) {
  const queryString = 'SELECT id FROM users WHERE username=?';
  return pool.query(queryString, [username]);
}

function getUserByUsername(username) {
  const queryString = 'SELECT * FROM users WHERE username=?';
  return pool.query(queryString, [username]);
}

function insertSubject(code, id, description) {
  const queryString = 'INSERT INTO subjects(id, user_id, description) VALUES (?, ?, ?)';
  const values = [code, id, description];
  return pool.query(queryString, values);
}

function getFileNamesForProblemDescriptions(subjectCode) {
  const queryString = 'SELECT file_name FROM problems WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function getFileNameForProblem(id) {
  const queryString = 'SELECT file_name FROM problems WHERE id=?';
  return pool.query(queryString, [id]);
}

function deleteProblems(subjectCode) {
  const queryString = 'DELETE FROM problems WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function deleteProblemById(id) {
  const queryString = 'DELETE FROM problems WHERE id=?';
  return pool.query(queryString, [id]);
}

function deleteSubject(subjectCode) {
  const queryString = 'DELETE FROM subjects WHERE id = ?';
  return pool.query(queryString, [subjectCode]);
}

function insertProblem(problemShortDescription, problemDeadline, filename, code, weight = 10) {
  const queryString =
    'INSERT INTO problems(short_description, deadline, file_name, subject_code, weight) VALUES (?, ?, ?, ?, ?)';
  return pool.query(queryString, [problemShortDescription, problemDeadline, filename, code, weight]);
}

function createUser(id, username, hash, fullName, role = 'student') {
  const queryString = 'INSERT INTO users(id, full_name, username, password, role) VALUES (?, ?, ?, ?, ?)';
  return pool.query(queryString, [id, fullName, username, hash, role]);
}

function checkSubject(code, userId) {
  const queryString = 'SELECT 1 FROM subjects WHERE user_id = ? AND id = ?';
  return pool.query(queryString, [userId, code]);
}

function checkProblem(id, userId) {
  const queryString =
    'SELECT subject_code FROM problems JOIN subjects ON problems.subject_code = subjects.id WHERE user_id = ? AND problems.id = ?';
  return pool.query(queryString, [userId, id]);
}

function getProblem(subjectCode, problemId) {
  const queryString = 'SELECT * FROM problems WHERE subject_code = ? AND id = ?';
  return pool.query(queryString, [subjectCode, problemId]);
}

function getOwner(code) {
  const queryString = 'SELECT user_id FROM subjects WHERE id = ?';
  return pool.query(queryString, [code]);
}

function changeRole(username, role = 'teacher') {
  const queryString = 'UPDATE users SET role=? WHERE username=?';
  return pool.query(queryString, [role, username]);
}

function getSubjectStudents(subjectCode) {
  const queryString =
    "SELECT full_name, username, student_id FROM users JOIN subject_students ON id = student_id WHERE role='student' AND subject_code=?";
  return pool.query(queryString, [subjectCode]);
}

function getOtherStudents(subjectCode) {
  const queryString =
    "SELECT full_name, username FROM users WHERE role='student' AND NOT EXISTS ( SELECT 1 FROM subject_students WHERE subject_students.student_id=id AND subject_students.subject_code=?) AND NOT EXISTS ( SELECT 1 FROM subject_invites WHERE subject_invites.student_id=id AND subject_invites.subject_code=?)";
  return pool.query(queryString, [subjectCode, subjectCode]);
}

function getPendingInvites(subjectCode) {
  const queryString =
    "SELECT full_name, username FROM users JOIN subject_invites ON id = student_id WHERE role='student' AND subject_code=?";
  return pool.query(queryString, [subjectCode]);
}

function inviteStudent(studentId, subjectCode) {
  const queryString = 'INSERT INTO subject_invites VALUES (?, ?)';
  return pool.query(queryString, [subjectCode, studentId]);
}

function revokeInvite(studentId, subjectCode) {
  const queryString = 'DELETE FROM subject_invites WHERE subject_code=? AND student_id=?';
  return pool.query(queryString, [subjectCode, studentId]);
}

function removeStudentFromSubject(studentId, subjectCode) {
  const queryString = 'DELETE FROM subject_students WHERE subject_code=? AND student_id=?';
  return pool.query(queryString, [subjectCode, studentId]);
}

function getStudentFinalGrades(subjectCode) {
  const queryString =
    'SELECT full_name, username, grade FROM subject_students JOIN users ON student_id=id WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function getStudentFinalGrade(studentId, subjectCode) {
  const queryString = 'SELECT grade FROM subject_students WHERE student_id=? AND subject_code=?';
  return pool.query(queryString, [studentId, subjectCode]);
}

function getStudentGrades(problemId) {
  const queryString = 'SELECT full_name, username, grade FROM grades JOIN users ON student_id=id WHERE problem_id=?';
  return pool.query(queryString, [problemId]);
}

function updateProblemWeight(problemId, weight) {
  const queryString = 'UPDATE problems SET weight = ? WHERE id=?';
  return pool.query(queryString, [weight, problemId]);
}

function updateProblemGrade(problemId, studentId, grade) {
  const queryString = 'UPDATE grades SET grade=? WHERE problem_id=? AND student_id=?';
  return pool.query(queryString, [grade, problemId, studentId]);
}

function addProblemGrade(problemId, studentId) {
  const queryString = 'INSERT INTO grades (problem_id, student_id) VALUES (?, ?)';
  return pool.query(queryString, [problemId, studentId]);
}

function getInvites(userId) {
  const queryString =
    'SELECT subject_code, full_name FROM subject_invites JOIN subjects ON subject_code = subjects.id JOIN users ON user_id = users.id WHERE student_id=?';
  return pool.query(queryString, [userId]);
}

function addStudentToSubject(subjectCode, studentId) {
  const queryString = 'INSERT INTO subject_students (subject_code, student_id) VALUES (?, ?)';
  return pool.query(queryString, [subjectCode, studentId]);
}

function getProblemMaxGrade(problemId) {
  const queryString = 'SELECT MAX(grade) AS maximum FROM grades WHERE problem_id=?';
  return pool.query(queryString, [problemId]);
}

function getProblemMinGrade(problemId) {
  const queryString = 'SELECT MIN(grade) AS minimum FROM grades WHERE problem_id=?';
  return pool.query(queryString, [problemId]);
}

function getProblemAvgGrade(problemId) {
  const queryString = 'SELECT AVG(grade) AS average FROM grades WHERE problem_id=?';
  return pool.query(queryString, [problemId]);
}

function getSubjectMaxGrade(subjectCode) {
  const queryString = 'SELECT MAX(grade) AS maximum FROM subject_students WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function getSubjectMinGrade(subjectCode) {
  const queryString = 'SELECT MIN(grade) AS minimum FROM subject_students WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function getSubjectAvgGrade(subjectCode) {
  const queryString = 'SELECT AVG(grade) AS average FROM subject_students WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function calculateStudentFinalGrade(studentId, subjectCode) {
  const queryString = `SELECT SUM(weight * grade) AS final_grade FROM grades
                      JOIN problems ON problem_id = problems.id 
                      JOIN subjects ON subject_code = subjects.id 
                      WHERE student_id = ? AND subject_code = ?`;
  return pool.query(queryString, [studentId, subjectCode]);
}

function updateFinalGrade(studentId, subjectCode, grade) {
  const queryString = 'UPDATE subject_students SET grade=? WHERE subject_code=? AND student_id=?';
  return pool.query(queryString, [grade, subjectCode, studentId]);
}

function closeSubject(subjectCode) {
  const queryString = 'UPDATE subjects SET closed = 1 WHERE id=?';
  return pool.query(queryString, [subjectCode]);
}

function isSubjectClosed(subjectCode) {
  const queryString = 'SELECT closed FROM subjects WHERE id=?';
  return pool.query(queryString, [subjectCode]);
}

function updateProblem(problemId, shortDescription, deadline) {
  const queryString = 'UPDATE problems SET short_description = ?, deadline = ? WHERE id = ?';
  return pool.query(queryString, [shortDescription, deadline, problemId]);
}

export {
  findAllSubjects,
  findStudentSubjects,
  getAllUsernames,
  getAllUsers,
  getProblems,
  getStudentProblems,
  insertSubject,
  getUserIdByUsername,
  getUserByUsername,
  getFileNamesForProblemDescriptions,
  deleteProblems,
  deleteSubject,
  insertProblem,
  getSubjectDescription,
  setSubjectDescription,
  deleteProblemById,
  getFileNameForProblem,
  createUser,
  checkSubject,
  checkProblem,
  getProblem,
  getOwner,
  changeRole,
  getSubjectStudents,
  getOtherStudents,
  getPendingInvites,
  inviteStudent,
  revokeInvite,
  removeStudentFromSubject,
  getStudentFinalGrades,
  getStudentFinalGrade,
  getStudentGrades,
  updateProblemGrade,
  addProblemGrade,
  updateProblemWeight,
  getInvites,
  addStudentToSubject,
  getProblemAvgGrade,
  getProblemMaxGrade,
  getProblemMinGrade,
  getSubjectAvgGrade,
  getSubjectMaxGrade,
  getSubjectMinGrade,
  calculateStudentFinalGrade,
  updateFinalGrade,
  closeSubject,
  isSubjectClosed,
  updateProblem,
  removeStudentGrade,
};
