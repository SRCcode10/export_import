import { createDatabase } from '@importexport/db';
import { getEnvironment } from '../config/env.js';

const environment = getEnvironment();

export const database = createDatabase(environment.DATABASE_URL);
