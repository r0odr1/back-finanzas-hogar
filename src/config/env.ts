import 'dotenv/config';

const jwtSecret = process.env.JWT_SECRET;
const sheetsSyncSecret = process.env.SHEETS_SYNC_SECRET;

if (!jwtSecret) {
  throw new Error('JWT_SECRET no está configurado.');
}

if (!sheetsSyncSecret) {
  throw new Error('SHEETS_SYNC_SECRET no está configurado.');
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret,
  sheetsSyncSecret,
};