import { executeSql } from "./db"
import { Biomarker } from "./types"

export async function createBiomarker(
    biomarker: Omit<Biomarker, 'created_at'>
): Promise<Biomarker | null> {
    const sql = `
        INSERT INTO biomarkers 
        (id, user_id, biomarker_type, biomarker_name, value, unit, reference_range, min_value, max_value, log_date, status, notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'));
    `
    
    const response = await executeSql(sql, [
        biomarker.id,
        biomarker.user_id,
        biomarker.biomarker_type,
        biomarker.biomarker_name,
        biomarker.value,
        biomarker.unit,
        biomarker.reference_range,
        biomarker.min_value,
        biomarker.max_value,
        biomarker.log_date,
        biomarker.status || null,
        biomarker.notes || null,
    ])
    
    if (response.error) {
        console.error("Error creating biomarker:", response.error)
        return null
    }
    
    return getBiomarkerById(biomarker.id)
}

export async function getBiomarkersByUser(userId: string): Promise<Biomarker[]> {
    const sql = `
        SELECT * FROM biomarkers 
        WHERE user_id = ?
        ORDER BY log_date DESC, created_at DESC;
    `
    
    const response = await executeSql<Biomarker[]>(sql, [userId])
    
    if (response.error || !response.data) {
        return []
    }
    
    return response.data
}

export async function getBiomarkersByType(userId: string, type: string): Promise<Biomarker[]> {
    const sql = `
        SELECT * FROM biomarkers 
        WHERE user_id = ? AND biomarker_type = ?
        ORDER BY log_date DESC, created_at DESC;
    `
    
    const response = await executeSql<Biomarker[]>(sql, [userId, type])
    
    if (response.error || !response.data) {
        return []
    }
    
    return response.data
}

export async function getBiomarkerById(id: string): Promise<Biomarker | null> {
    const sql = `SELECT * FROM biomarkers WHERE id = ?;`
    
    const response = await executeSql<Biomarker[]>(sql, [id])
    
    if (response.error || !response.data || response.data.length === 0) {
        return null
    }
    
    return response.data[0]
}

export async function deleteBiomarker(id: string): Promise<boolean> {
    const sql = `DELETE FROM biomarkers WHERE id = ?;`
    
    const response = await executeSql(sql, [id])
    
    return response.error === null && (response.rowsAffected ?? 0) > 0
}
