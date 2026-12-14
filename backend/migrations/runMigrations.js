const mysql = require('mysql2/promise');
const { sequelize, dbConfig } = require('../config/database');
const migration001 = require('./001_initial_schema');

async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.end();
}

async function runMigrations() {
  const args = process.argv.slice(2);
  const fresh = args.includes('--fresh');
  const shouldSeed = args.includes('--seed');

  try {
    console.log(`[Migrate] Ensuring database "${dbConfig.database}" exists...`);
    await ensureDatabase();
    await sequelize.authenticate();

    if (fresh) {
      console.log('[Migrate] Running fresh migration (dropping existing tables)...');
      await migration001.up(sequelize, { fresh: true });
    }

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS \`sequelize_migrations\` (
        \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(150) NOT NULL UNIQUE,
        \`applied_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [rows] = await sequelize.query(
      'SELECT name FROM sequelize_migrations WHERE name = ?',
      { replacements: [migration001.name] }
    );

    if (rows.length === 0 || fresh) {
      if (!fresh) {
        await migration001.up(sequelize, { fresh: false });
      }
      await sequelize.query(
        'INSERT IGNORE INTO sequelize_migrations (name) VALUES (?)',
        { replacements: [migration001.name] }
      );
      console.log(`[Migrate] Applied migration: ${migration001.name}`);
    } else {
      console.log(`[Migrate] Already up to date: ${migration001.name}`);
    }

    if (shouldSeed) {
      const { runSeeders } = require('../seeders/runSeeders');
      await runSeeders({ closeConnection: false });
    }

    await sequelize.close();
    console.log('[Migrate] Done.');
    process.exit(0);
  } catch (err) {
    console.error('[Migrate] Error:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  runMigrations();
}

module.exports = { ensureDatabase };
