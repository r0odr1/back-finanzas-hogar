import { Router } from 'express';
import { movement } from '../controllers/sync.controller';
import { authenticateSync } from '../middlewares/sync.middleware';

const router = Router();

router.post('/movements', authenticateSync, movement);

export default router;