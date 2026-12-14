const fs = require('fs');
const path = require('path');

/**
 * Migration 001: Initial 32-table schema for skillpath_db.
 * Reads DDL statements from database/skillpath_db.sql so SQL file and
 * migration runner stay in exact sync.
 */
module.exports = {
  name: '001_initial_schema',

  async up(sequelize, { fresh = false } = {}) {
    const sqlPath = path.resolve(__dirname, '..', '..', 'database', 'skillpath_db.sql');
    const rawSql = fs.readFileSync(sqlPath, 'utf8');

    // Remove line comments and split into individual SQL statements
    const cleanedSql = rawSql
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n');

    const statements = cleanedSql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      const upper = stmt.toUpperCase();
      if (upper.startsWith('CREATE DATABASE') || upper.startsWith('USE ')) {
        continue;
      }
      if (!fresh && (upper.startsWith('DROP TABLE') || upper.startsWith('SET FOREIGN_KEY_CHECKS'))) {
        continue;
      }
      const finalStmt = !fresh && upper.startsWith('CREATE TABLE `')
        ? stmt.replace(/^CREATE TABLE `/i, 'CREATE TABLE IF NOT EXISTS `')
        : stmt;
      await sequelize.query(finalStmt);
    }
  },
};
