import { Pool } from 'pg';

const databaseUrl = process.env.DATABASE_URL || 
  `postgresql://${process.env.PGUSER || 'flowise'}:${process.env.FLOWISE_DB_PASSWORD}@${process.env.PGHOST || '92.113.151.229'}:${process.env.PGPORT || 5432}/${process.env.PGDATABASE || 'flowise'}`;

export const pool = new Pool({ 
  connectionString: databaseUrl,
  ssl: false
});

// Тестируем подключение
pool.on('connect', () => {
  console.log('✓ PostgreSQL connected to database');
});

pool.on('error', (err) => {
  console.error('PostgreSQL connection error:', err);
});

export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params),
  getClient: () => pool.connect()
};
