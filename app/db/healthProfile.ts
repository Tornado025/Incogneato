import { executeSql } from "./db"
import { HealthProfile } from "./types"

export async function createHealthProfile(
    userId: string,
    age: number | null,
    weight: number | null,
    height: number | null,
    sex: string | null,
    activityLevel: string | null,
    healthConditions: string | null
): Promise<HealthProfile | null> {
    const sql = `
        INSERT INTO user_health_profiles 
        (user_id, age, weight, height, sex, activity_level, health_conditions, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
    `
    
    const response = await executeSql(sql, [
        userId,
        age,
        weight,
        height,
        sex,
        activityLevel,
        healthConditions,
    ])
    
    if (response.error) {
        console.error("Error creating health profile:", response.error)
        return null
    }
    
    return getHealthProfile(userId)
}

export async function getHealthProfile(userId: string): Promise<HealthProfile | null> {
    const sql = `SELECT * FROM user_health_profiles WHERE user_id = ?;`
    
    const response = await executeSql<HealthProfile[]>(sql, [userId])
    
    if (response.error || !response.data || response.data.length === 0) {
        return null
    }
    
    return response.data[0]
}

export async function updateHealthProfile(
    userId: string,
    updates: Partial<Omit<HealthProfile, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
    const fields: string[] = []
    const values: any[] = []
    
    if (updates.age !== undefined) {
        fields.push('age = ?')
        values.push(updates.age)
    }
    if (updates.weight !== undefined) {
        fields.push('weight = ?')
        values.push(updates.weight)
    }
    if (updates.height !== undefined) {
        fields.push('height = ?')
        values.push(updates.height)
    }
    if (updates.sex !== undefined) {
        fields.push('sex = ?')
        values.push(updates.sex)
    }
    if (updates.activity_level !== undefined) {
        fields.push('activity_level = ?')
        values.push(updates.activity_level)
    }
    if (updates.health_conditions !== undefined) {
        fields.push('health_conditions = ?')
        values.push(updates.health_conditions)
    }
    
    if (fields.length === 0) {
        return false
    }
    
    fields.push('updated_at = datetime(\'now\')')
    values.push(userId)
    
    const sql = `
        UPDATE user_health_profiles 
        SET ${fields.join(', ')}
        WHERE user_id = ?;
    `
    
    const response = await executeSql(sql, values)
    
    return response.error === null && (response.rowsAffected ?? 0) > 0
}
