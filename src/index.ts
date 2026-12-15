// oxlint-disable no-console
process.loadEnvFile();

import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import CustomError from './errors/custom-error';
import authRouter from './routes/auth.route';
import chapterRouter from './routes/chapter.route';
import verifyJWT from './middleware/verify-jwt';

const app = express();

app.use(express.json());

app.use('/auth', authRouter);

app.use(verifyJWT);

app.use('/chapters', chapterRouter);

app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  const status = err instanceof CustomError ? err.statusCode : 500;
  res.status(status).send(err.message);
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, (error?: Error) => {
  if (error) {
    throw error;
  }
  console.log(`Listening on port ${PORT}!`);
});
