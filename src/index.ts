
import dotenv from 'dotenv';
dotenv.config();

import express, { Response, Request } from 'express';
import logger from '@utils/logger';
import cookieParser from 'cookie-parser';

import authRoutes from '@routes/auth';

import { SuccessReturn } from '@returns/sucessReturn';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();
const port = process.env.APP_PORT || 4001;

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Muitas requisições, tente novamente mais tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

app.use(
  cors({
    origin: [
      'http://localhost:5173'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use('/auth', authRoutes);

app.get('/', async (req: Request, res: Response) => {
  return SuccessReturn({ msg: 'API', res: res, status: 200, data: new Date() });
});

app.listen(port, () => {
  logger.info(`API http://localhost:${port}`);
});
