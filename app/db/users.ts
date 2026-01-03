import { executeSql } from "./db"
import { User } from "./types"

export async function createUser(id: string): Promise<User | null> {
    const sql = `
        INSERT INTO users (id, created_at, updated_at)
        VALUES (?, datetime('now'), datetime('now'));
    `
    
    const response = await executeSql(sql, [id])
    
    if (response.error) {
        console.error("Error creating user:", response.error)
        return null
    }
    
    return getUserById(id)
}

export async function getUserById(id: string): Promise<User | null> {
    const sql = `SELECT * FROM users WHERE id = ?;`
    
    const response = await executeSql<User[]>(sql, [id])
    
    if (response.error || !response.data || response.data.length === 0) {
        return null
    }
    
    return response.data[0]
}

export async function updateUser(id: string): Promise<boolean> {
    const sql = `
        UPDATE users 
        SET updated_at = datetime('now')
        WHERE id = ?;
    `
    
    const response = await executeSql(sql, [id])
    
    return response.error === null && (response.rowsAffected ?? 0) > 0
}

export async function deleteUser(id: string): Promise<boolean> {
    const sql = `DELETE FROM users WHERE id = ?;`
    
    const response = await executeSql(sql, [id])
    
    return response.error === null && (response.rowsAffected ?? 0) > 0
}

export async function getAllUsers(): Promise<User[]> {
    const sql = `SELECT * FROM users ORDER BY created_at DESC;`
    
    const response = await executeSql<User[]>(sql, [])
    
    if (response.error || !response.data) {
        console.error("Error getting all users:", response.error)
        return []
    }
    
    return response.data
}

export async function deleteAllData(): Promise<boolean> {
    try {
        // Delete in reverse order of foreign key dependencies
        const tables = [
            'biomarkers',
            'meals',
            'streaks',
            'daily_goals',
            'user_privacy_settings',
            'user_health_profiles',
            'users'
        ]
        
        for (const table of tables) {
            const sql = `DELETE FROM ${table};`
            const response = await executeSql(sql, [])
            if (response.error) {
                console.error(`Error deleting from ${table}:`, response.error)
                return false
            }
        }
        
        console.log('All data deleted successfully')
        return true
    } catch (error) {
        console.error('Error in deleteAllData:', error)
        return false
    }
}

export async function getAllDataForDebug(): Promise<Record<string, any>> {
    const data: Record<string, any> = {}
    
    const tables = [
        'users',
        'user_health_profiles',
        'user_privacy_settings',
        'daily_goals',
        'meals',
        'biomarkers',
        'streaks',
        'migration_meta'
    ]
    
    for (const table of tables) {
        const sql = `SELECT * FROM ${table};`
        const response = await executeSql<any[]>(sql, [])
        data[table] = response.data || []
    }
    
    return data
}
