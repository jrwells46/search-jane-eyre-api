process.loadEnvFile();

import express, { NextFunction, Request, Response } from 'express';
import chapterRouter from './routes/chapterRouter';
import CustomError from './errors/CustomError.js';

const app = express();

app.use('/chapters', chapterRouter);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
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
