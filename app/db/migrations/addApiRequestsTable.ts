import * as SQLite from 'expo-sqlite';

export const addApiRequestsTableMigration = async (db: SQLite.SQLiteDatabase) => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS api_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      endpoint TEXT NOT NULL,
      request_data TEXT,
      privacy_mode TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    
    CREATE INDEX IF NOT EXISTS idx_api_requests_user_id ON api_requests(user_id);
    CREATE INDEX IF NOT EXISTS idx_api_requests_created_at ON api_requests(created_at);
  `);
};
