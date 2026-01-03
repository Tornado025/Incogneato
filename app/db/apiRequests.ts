import { getDatabase } from './db';
import { ApiRequest } from './types';

export async function createApiRequest(data: Omit<ApiRequest, 'id' | 'created_at'>): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.runAsync(
    'INSERT INTO api_requests (user_id, endpoint, request_data, privacy_mode) VALUES (?, ?, ?, ?)',
    [data.user_id, data.endpoint, data.request_data, data.privacy_mode]
  );
}

export async function getRecentApiRequests(userId: string, limit: number = 5): Promise<ApiRequest[]> {
  const db = await getDatabase();
  if (!db) return [];

  const result = await db.getAllAsync<ApiRequest>(
    'SELECT * FROM api_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
    [userId, limit]
  );

  return result;
}

export async function deleteAllApiRequests(userId: string): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.runAsync('DELETE FROM api_requests WHERE user_id = ?', [userId]);
}
