import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres/neon-http';
import { relations } from './relations';

const db = drizzle(process.env.DATABASE_URL!, { relations });

export { db };
