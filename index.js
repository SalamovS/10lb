import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import morgan from 'morgan'; 
import router from './router/index.js';

dotenv.config();

const app = express();

app.use(morgan('dev')); 
app.use(express.json());
app.use(cookieParser());

app.use('/api', router);

const start = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        app.listen(5000, () => console.log('SRS BACKEND STARTED ON 5000'));
    } catch (e) { console.log(e); }
}
start();