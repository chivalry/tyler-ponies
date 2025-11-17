import { pool } from '../config/database';
import * as fs from 'fs';
import * as path from 'path';

export async function runMigrations(): Promise<void> {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Running database migrations...');
    
    // Create migrations tracking table
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Get list of applied migrations
    const appliedResult = await client.query(
      'SELECT filename FROM schema_migrations ORDER BY filename'
    );
    const appliedMigrations = new Set(appliedResult.rows.map((row: any) => row.filename));
    
    // Read migration files
    const migrationsDir = path.join(__dirname, 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter((file: string) => file.endsWith('.sql'))
      .sort();
    
    // Apply pending migrations
    for (const filename of migrationFiles) {
      if (!appliedMigrations.has(filename)) {
        console.log(`  ⏳ Applying migration: ${filename}`);
        
        const filePath = path.join(migrationsDir, filename);
        const sql = fs.readFileSync(filePath, 'utf8');
        
        await client.query('BEGIN');
        try {
          await client.query(sql);
          await client.query(
            'INSERT INTO schema_migrations (filename) VALUES ($1)',
            [filename]
          );
          await client.query('COMMIT');
          console.log(`  ✅ Applied migration: ${filename}`);
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        }
      }
    }
    
    console.log('✅ All migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
}
