import { Router, type RequestHandler } from 'express';
import { currentUser } from '../middleware/auth';
import { parseInput } from '../shared/validation';
import { loginSchema, registerSchema } from './authSchemas';
import type { AuthService } from './authService';

export function authRoutes(auth: AuthService, authenticate: RequestHandler): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const result = await auth.register(parseInput(registerSchema, req.body));
    res.status(201).json(result);
  });

  router.post('/login', async (req, res) => {
    const result = await auth.login(parseInput(loginSchema, req.body));
    res.json(result);
  });

  router.get('/me', authenticate, (req, res) => {
    res.json({ user: auth.getProfile(currentUser(req).userId) });
  });

  return router;
}
