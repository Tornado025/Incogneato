import { getDatabase } from "./db"

export interface Migration {
    startVersion: number
    endVersion: number
    queries: string[]
}

export function createMigrationMetaTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS migration_meta (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            version INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
    `
}

export async function getCurrentVersion(): Promise<number> {
    const db = await getDatabase()
    if (!db) {
        throw new Error("Database not initialized")
    }

    // Ensure migration_meta table exists
    await db.execAsync(createMigrationMetaTable())

    // Initialize with version 0 if no record exists
    await db.execAsync(`
        INSERT OR IGNORE INTO migration_meta (id, version) VALUES (1, 0);
    `)

    const result = await db.getFirstAsync<{ version: number }>(
        `SELECT version FROM migration_meta WHERE id = 1;`,
    )

    return result?.version ?? 0
}

export async function updateVersion(newVersion: number): Promise<void> {
    const db = await getDatabase()
    if (!db) {
        throw new Error("Database not initialized")
    }

    await db.execAsync(
        `UPDATE migration_meta 
         SET version = ${newVersion}, updated_at = datetime('now') 
         WHERE id = 1;`,
    )
}
