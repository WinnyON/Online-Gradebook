import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import routes from './routes.js';
import api from './api.js';
import apiAuth from './apiAuth.js';
import apiManagement from './apiManagement.js';
import errorMiddleware from './error.middleware.js';
import cookieParser from 'cookie-parser';
import handleAuthorization from './authorization.js';

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

app.use(cors());
app.use(cookieParser());
app.use(handleAuthorization);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('./public'));
app.use('/uploads', express.static('./uploads'));
app.use('/', routes);
app.use('/api', api);
app.use('/api', apiAuth);
app.use('/api', apiManagement);
app.use(errorMiddleware);

app.listen(8080, () => {
  console.log('Server listening...');
});
