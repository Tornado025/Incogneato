import { executeSql } from "./db"
import { PrivacySettings } from "./types"

export async function createPrivacySettings(
    userId: string,
    privacyMode: 'green' | 'yellow' | 'red'
): Promise<PrivacySettings | null> {
    const sql = `
        INSERT INTO user_privacy_settings 
        (user_id, privacy_mode, created_at, updated_at)
        VALUES (?, ?, datetime('now'), datetime('now'));
    `
    
    const response = await executeSql(sql, [userId, privacyMode])
    
    if (response.error) {
        console.error("Error creating privacy settings:", response.error)
        return null
    }
    
    return getPrivacySettings(userId)
}

export async function getPrivacySettings(userId: string): Promise<PrivacySettings | null> {
    const sql = `SELECT * FROM user_privacy_settings WHERE user_id = ?;`
    
    const response = await executeSql<PrivacySettings[]>(sql, [userId])
    
    if (response.error || !response.data || response.data.length === 0) {
        return null
    }
    
    return response.data[0]
}

export async function updatePrivacySettings(
    userId: string,
    privacyMode: 'green' | 'yellow' | 'red'
): Promise<boolean> {
    const sql = `
        UPDATE user_privacy_settings 
        SET privacy_mode = ?, updated_at = datetime('now')
        WHERE user_id = ?;
    `
    
    const response = await executeSql(sql, [privacyMode, userId])
    
    return response.error === null && (response.rowsAffected ?? 0) > 0
}
