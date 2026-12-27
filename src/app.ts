import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import CustomError from './errors/custom-error';
import authRouter from './routes/auth.route';
import categoryRouter from './routes/category.route';
import chapterRouter from './routes/chapter.route';
import paragraphRouter from './routes/paragraph.route';
import termRouter from './routes/term.route';
import verifyJWT from './middleware/verify-jwt';
import wordRouter from './routes/word.route';

const app = express();

app.use(express.json());

app.use('/auth', authRouter);

app.use(verifyJWT);

app.use('/categories', categoryRouter);
app.use('/chapters', chapterRouter);
app.use('/chapters/:chapterId/paragraphs', paragraphRouter);
app.use('/terms', termRouter);
app.use('/words', wordRouter);

app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  const status = err instanceof CustomError ? err.statusCode : 500;
  res.status(status).send(err.message);
});

export default app;
