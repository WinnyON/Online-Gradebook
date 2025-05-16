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

function getAllUsers() {
  const queryString = 'SELECT username FROM users';
  return pool.query(queryString);
}

function getProblems(subjectCode) {
  const queryString = 'SELECT id, short_description, deadline, file_name FROM problems WHERE subject_code=?';
  return pool.query(queryString, [subjectCode]);
}

function getSubjectDescription(subjectCode) {
  const queryString = 'SELECT description FROM subjects WHERE id=?';
  return pool.query(queryString, [subjectCode]);
}

function getUserByUsername(username) {
  const queryString = 'SELECT id FROM users WHERE username=?';
  return pool.query(queryString, [username]);
}

function insertSubject(code, id, description) {
  const queryString = 'INSERT INTO subjects VALUES (?, ?, ?)';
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

function insertProblem(problemShortDescription, problemDeadline, filename, code) {
  const queryString = 'INSERT INTO problems(short_description, deadline, file_name, subject_code) VALUES (?, ?, ?, ?)';
  return pool.query(queryString, [problemShortDescription, problemDeadline, filename, code]);
}

export {
  findAllSubjects,
  getAllUsers,
  getProblems,
  insertSubject,
  getUserByUsername,
  getFileNamesForProblemDescriptions,
  deleteProblems,
  deleteSubject,
  insertProblem,
  getSubjectDescription,
  deleteProblemById,
  getFileNameForProblem,
};
