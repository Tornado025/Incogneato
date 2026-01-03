import { getDatabase } from "./db"
import { getCurrentVersion, Migration, updateVersion } from "./migrationMeta"
import { addInitialTablesMigration } from "./migrations/addInitialTables"
import { addStreaksTableMigration } from "./migrations/addStreaksTable"
import { updateDailyGoalsAddDirectionMigration } from "./migrations/updateDailyGoalsAddDirection"
import { addApiRequestsTableMigration } from "./migrations/addApiRequestsTable"

// Simple migration logger
const migrationLog = {
    info: (message: string) => console.log(message),
    error: (message: string) => console.error(message),
}

export async function createTables() {
    const db = await getDatabase()
    if (!db) {
        throw new Error("Database not initialized")
    }

    // Define all migrations in order
    const migrations: Migration[] = [
        addInitialTablesMigration(),
        addStreaksTableMigration(),
        updateDailyGoalsAddDirectionMigration(),
        {
            startVersion: 3,
            endVersion: 4,
            queries: [
                `CREATE TABLE IF NOT EXISTS api_requests (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id TEXT NOT NULL,
                    endpoint TEXT NOT NULL,
                    request_data TEXT,
                    privacy_mode TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                );`,
                `CREATE INDEX IF NOT EXISTS idx_api_requests_user_id ON api_requests(user_id);`,
                `CREATE INDEX IF NOT EXISTS idx_api_requests_created_at ON api_requests(created_at);`
            ],
        },
    ]

    await db.withTransactionAsync(async () => {
        let currentVersion = await getCurrentVersion()
        migrationLog.info(
            `[Migration] Starting migrations from version ${currentVersion}`,
        )

        for (const migration of migrations) {
            const firstQuery =
                migration.queries[0]?.substring(0, 50) + "..." || "No queries"

            // Skip if already applied
            if (currentVersion >= migration.endVersion) {
                migrationLog.info(
                    `[Migration] v${migration.startVersion}→${migration.endVersion} SKIPPED (already applied): ${firstQuery}`,
                )
                continue
            }

            // Check if we can apply this migration
            if (currentVersion !== migration.startVersion) {
                migrationLog.error(
                    `[Migration] v${migration.startVersion}→${migration.endVersion} VERSION MISMATCH: expected ${migration.startVersion}, got ${currentVersion}`,
                )
                throw new Error(
                    `Migration version mismatch: expected ${migration.startVersion}, got ${currentVersion}`,
                )
            }

            migrationLog.info(
                `[Migration] v${migration.startVersion}→${migration.endVersion} APPLYING (${migration.queries.length} queries): ${firstQuery}`,
            )

            // Apply migration queries
            for (const query of migration.queries) {
                await db.execAsync(query)
            }

            // Update version
            await updateVersion(migration.endVersion)
            currentVersion = migration.endVersion
            migrationLog.info(
                `[Migration] v${migration.startVersion}→${migration.endVersion} COMPLETED - now at version ${currentVersion}`,
            )
        }

        migrationLog.info(
            `[Migration] All migrations completed - final version: ${currentVersion}`,
        )
        
        // Safety check: Ensure api_requests table exists (in case migration 3→4 was skipped with wrong format)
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
        `);
        await db.execAsync(`CREATE INDEX IF NOT EXISTS idx_api_requests_user_id ON api_requests(user_id);`);
        await db.execAsync(`CREATE INDEX IF NOT EXISTS idx_api_requests_created_at ON api_requests(created_at);`);
        migrationLog.info('[Migration] Safety check: api_requests table ensured');
    })

    return migrations
}

// Table creation functions for migrations

export function createUsersTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
    `
}

export function createHealthProfilesTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS user_health_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL UNIQUE,
            age INTEGER,
            weight REAL,
            height REAL,
            sex TEXT,
            activity_level TEXT,
            health_conditions TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `
}

export function createPrivacySettingsTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS user_privacy_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL UNIQUE,
            privacy_mode TEXT NOT NULL DEFAULT 'green',
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            CHECK (privacy_mode IN ('green', 'yellow', 'red'))
        );
    `
}

export function createDailyGoalsTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS daily_goals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            goal_type TEXT NOT NULL,
            target_value REAL NOT NULL,
            min_value REAL NOT NULL,
            max_value REAL NOT NULL,
            unit TEXT NOT NULL,
            template_name TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `
}

export function createDailyGoalsIndexes(): string[] {
    return [
        `CREATE INDEX IF NOT EXISTS idx_daily_goals_user_id ON daily_goals(user_id);`,
        `CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_goals_user_type ON daily_goals(user_id, goal_type);`,
    ]
}

export function createMealsTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS meals (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            meal_date TEXT NOT NULL,
            meal_time TEXT NOT NULL,
            calories REAL NOT NULL DEFAULT 0,
            carbs REAL NOT NULL DEFAULT 0,
            protein REAL NOT NULL DEFAULT 0,
            fats REAL DEFAULT 0,
            image_uri TEXT,
            notes TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `
}

export function createMealsIndexes(): string[] {
    return [
        `CREATE INDEX IF NOT EXISTS idx_meals_user_date ON meals(user_id, meal_date);`,
        `CREATE INDEX IF NOT EXISTS idx_meals_user_id ON meals(user_id);`,
    ]
}

export function createBiomarkersTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS biomarkers (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            biomarker_type TEXT NOT NULL,
            biomarker_name TEXT NOT NULL,
            value REAL NOT NULL,
            unit TEXT NOT NULL,
            reference_range TEXT NOT NULL,
            min_value REAL NOT NULL,
            max_value REAL NOT NULL,
            log_date TEXT NOT NULL,
            status TEXT,
            notes TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `
}

export function createBiomarkersIndexes(): string[] {
    return [
        `CREATE INDEX IF NOT EXISTS idx_biomarkers_user_date ON biomarkers(user_id, log_date);`,
        `CREATE INDEX IF NOT EXISTS idx_biomarkers_user_type ON biomarkers(user_id, biomarker_type);`,
    ]
}

export function createStreaksTable(): string {
    return `
        CREATE TABLE IF NOT EXISTS streaks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            streak_date TEXT NOT NULL,
            goals_met INTEGER NOT NULL DEFAULT 0,
            calories_met INTEGER NOT NULL DEFAULT 0,
            protein_met INTEGER NOT NULL DEFAULT 0,
            carbs_met INTEGER NOT NULL DEFAULT 0,
            current_streak INTEGER NOT NULL DEFAULT 0,
            best_streak INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(user_id, streak_date)
        );
        CREATE INDEX IF NOT EXISTS idx_streaks_user_date ON streaks(user_id, streak_date DESC);
    `
}
