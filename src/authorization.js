import jwt from 'jsonwebtoken';
import { readFile } from 'fs';

let secret = '';
function readJsonFile(filePath) {
  readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading the file:', err);
      return;
    }
    try {
      const jsonData = JSON.parse(data);
      secret = jsonData.secret;
    } catch (parseError) {
      console.error('Error parsing JSON:', parseError);
    }
  });
}

readJsonFile('./secret.json');

export default function handleAuthorization(req, res, next) {
  if (req.cookies.token) {
    try {
      const token = jwt.verify(req.cookies.token, secret);
      req.user = token;
      next();
    } catch {
      next();
    }
  } else {
    next();
  }
}
