import mysql from 'mysql2';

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
