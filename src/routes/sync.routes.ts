import { Router } from 'express';
import { monthlyIncome, monthlyIncomeEntry, movement } from '../controllers/sync.controller';
import { authenticateSync } from '../middlewares/sync.middleware';

const router = Router();

router.post('/movements', authenticateSync, movement);
router.post('/monthly-incomes', authenticateSync, monthlyIncome);
router.post('/monthly-income-entries', authenticateSync, monthlyIncomeEntry);

export default router;