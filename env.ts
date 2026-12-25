import dotenv from 'dotenv';

dotenv.config();

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return value;
};

export const MONGODB_URI = requireEnv('MONGODB_URI');
export const SECRET_KEY = requireEnv('SECRET_KEY');
