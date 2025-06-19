USE naplo;

DROP TABLE IF EXISTS users;
CREATE TABLE users(
	id INT PRIMARY KEY,
    full_name VARCHAR(100),
    username VARCHAR(100) UNIQUE,
    password VARCHAR(512),
    role VARCHAR(10) -- student/teacher
);


DROP TABLE IF EXISTS subjects;
CREATE TABLE subjects(
	id VARCHAR(100) PRIMARY KEY,
    user_id INT REFERENCES users(id),
    description VARCHAR(250),
    closed INT DEFAULT 0
);

DROP TABLE IF EXISTS subject_invites;
CREATE TABLE subject_invites(
	subject_code VARCHAR(100) REFERENCES subjects(id) ON DELETE CASCADE,
    student_id INT REFERENCES users(id),
    PRIMARY KEY (subject_code, student_id)
);

DROP TABLE IF EXISTS subject_students;
CREATE TABLE subject_students(
	subject_code VARCHAR(100) REFERENCES subjects(id) ON DELETE CASCADE,
    student_id INT REFERENCES users(id),
    grade INT CHECK (grade BETWEEN 0 AND 10),
    PRIMARY KEY (subject_code, student_id)
);

DROP TABLE IF EXISTS problems;
CREATE TABLE problems(
	id INT PRIMARY KEY AUTO_INCREMENT,
    short_description VARCHAR(250),
    deadline DATETIME,
    file_name VARCHAR(100),
    subject_code VARCHAR(100) REFERENCES subjects(id) ON DELETE CASCADE,
    weight INT
);

DROP TABLE IF EXISTS grades;
CREATE TABLE grades (
	problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
    student_id INT REFERENCES users(id),
    grade INT CHECK (grade BETWEEN 1 AND 10)
);	

INSERT INTO users VALUES (1, 'ADMIN', 'admin', '$2b$10$Svjt5Bg1777LKCVx0SE38OLbw/B6zV2iuE0BA09hMoBNROfBJkqYG', 'teacher');

-- INSERT INTO users VALUES (1, 'Janos'), (2, 'Gauss'), (3, 'Caroll');
-- INSERT INTO subjects VALUES ('Matematika1', 1, 'valamiiiiilyen matek'),
-- 							('Matek2', 2, 'sorozatos matek'),
-- 							('Matekecske3', 3, 'ez is valamilyen matek');
                            