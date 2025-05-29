USE naplo;

DROP TABLE IF EXISTS users;
CREATE TABLE users(
	id INT PRIMARY KEY, -- AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE,
    password VARCHAR(512)
);

DROP TABLE IF EXISTS subjects;
CREATE TABLE subjects(
	id VARCHAR(100) PRIMARY KEY,
    user_id INT REFERENCES users(id),
    description VARCHAR(250)
);

DROP TABLE IF EXISTS problems;
CREATE TABLE problems(
	id INT PRIMARY KEY AUTO_INCREMENT,
    short_description VARCHAR(250),
    deadline DATETIME,
    file_name VARCHAR(100),
    subject_code VARCHAR(100) REFERENCES subjects(id)
);

-- INSERT INTO users VALUES (1, 'Janos'), (2, 'Gauss'), (3, 'Caroll');
-- INSERT INTO subjects VALUES ('Matematika1', 1, 'valamiiiiilyen matek'),
-- 							('Matek2', 2, 'sorozatos matek'),
-- 							('Matekecske3', 3, 'ez is valamilyen matek');
                            