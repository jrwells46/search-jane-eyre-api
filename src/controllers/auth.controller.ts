import type { RequestHandler } from 'express';
import { authService } from '../services/auth.service';

export const authenticate: RequestHandler = async (req, res) => {
  const { username, password } = req.body;
  const authToken = await authService.authenticateUser(username, password);
  res.status(201).json(authToken);
};
