import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({ users: ['User1', 'User2', 'User3'] });
});

export default router;