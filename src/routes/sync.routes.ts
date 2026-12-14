import { Router } from 'express';
import { monthlyIncome, movement } from '../controllers/sync.controller';
import { authenticateSync } from '../middlewares/sync.middleware';

const router = Router();

router.post('/movements', authenticateSync, movement);
router.post('/monthly-incomes', authenticateSync, monthlyIncome);

export default router;