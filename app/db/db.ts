import { SQLiteDatabase, openDatabaseAsync } from "expo-sqlite"
import { createTables } from "./schema"

const SQLITE_DB_NAME = "incogneato.db"
const SHOULD_LOG_QUERIES = false
const SHOULD_LOG_RESULTS = false

let dbInstance: SQLiteDatabase | null = null

export async function openSqliteDatabase(): Promise<SQLiteDatabase> {
    return openDatabaseAsync(SQLITE_DB_NAME)
}

export async function closeSqliteDatabase(db: SQLiteDatabase): Promise<void> {
    return db.closeAsync()
}

export async function loadDatabaseOnAppStart() {
    if (dbInstance) {
        return
    }
    try {
        dbInstance = await openSqliteDatabase()
        console.log("SQLite database opened successfully:", SQLITE_DB_NAME)

        console.log("Attempting to create tables...")
        await createTables()
        console.log("Tables created successfully.")
    } catch (error) {
        console.error("Failed to open SQLite database:", error)
    }
}

export function getDatabase(): SQLiteDatabase | null {
    return dbInstance
}

export interface DatabaseResponse<T> {
    rowsAffected: number | null
    error: string | null
    data: T | null
}

export async function executeSql<T>(
    sql: string,
    params: any[] = [],
): Promise<DatabaseResponse<T>> {
    try {
        if (!dbInstance) {
            throw new Error(
                "Database not initialized. Call loadDatabaseOnAppStart first.",
            )
        }

        if (SHOULD_LOG_QUERIES)
            console.log("Executing SQL:", sql, "with params:", params)

        const statement = await dbInstance.prepareAsync(sql)
        const res = await statement.executeAsync(params)
        const rows = await res.getAllAsync()
        await statement.finalizeAsync()

        if (SHOULD_LOG_RESULTS) console.log("SQL execution result:", rows)

        return {
            rowsAffected: res.changes,
            error: null,
            data:
                rows.length > 0 ? (rows as unknown as T) : ([] as unknown as T),
        }
    } catch (error) {
        console.log("SQL execution error:", error, "query:", sql)
        return {
            rowsAffected: null,
            error: error instanceof Error ? error.message : String(error),
            data: null,
        }
    }
}
