const path = require('path');
const fs = require('fs');
const env = require('./env');

let db = null;
let isPostgres = false;

// Initialize Database connection
function initDb() {
  if (db) return db;

  if (env.DB_ENGINE === 'postgres' || (env.DATABASE_URL && env.DATABASE_URL.startsWith('postgres'))) {
    try {
      const { Pool } = require('pg');
      db = new Pool({
        connectionString: env.DATABASE_URL || undefined,
        host: env.PG_HOST,
        port: env.PG_PORT,
        database: env.PG_DATABASE,
        user: env.PG_USER,
        password: env.PG_PASSWORD,
      });
      isPostgres = true;
      console.log('📦 Connected to PostgreSQL pool');
      return db;
    } catch (err) {
      console.warn('⚠️  PostgreSQL driver not found or failed, falling back to SQLite:', err.message);
    }
  }

  // SQLite (better-sqlite3) default
  const Database = require('better-sqlite3');
  const dbDir = path.dirname(env.DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(env.DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  isPostgres = false;
  return db;
}

// Convert PostgreSQL style $1, $2 to SQLite ? placeholders if needed
function normalizeSql(sql) {
  if (!isPostgres) {
    return sql.replace(/\$(\d+)/g, '?');
  }
  let index = 1;
  return sql.replace(/\?/g, () => `$${index++}`);
}

const dbHelper = {
  getRawDb() {
    return initDb();
  },

  isPostgres() {
    return isPostgres;
  },

  // Query multiple rows
  query(sql, params = []) {
    const raw = initDb();
    const finalSql = normalizeSql(sql);
    if (isPostgres) {
      return raw.query(finalSql, params).then(res => res.rows);
    }
    return raw.prepare(finalSql).all(...params);
  },

  // Query single row
  get(sql, params = []) {
    const raw = initDb();
    const finalSql = normalizeSql(sql);
    if (isPostgres) {
      return raw.query(finalSql, params).then(res => res.rows[0] || null);
    }
    return raw.prepare(finalSql).get(...params) || null;
  },

  // Execute insert / update / delete
  run(sql, params = []) {
    const raw = initDb();
    const finalSql = normalizeSql(sql);
    if (isPostgres) {
      return raw.query(finalSql, params).then(res => ({
        changes: res.rowCount,
        lastInsertRowid: res.rows[0]?.id || null,
      }));
    }
    const info = raw.prepare(finalSql).run(...params);
    return {
      changes: info.changes,
      lastInsertRowid: info.lastInsertRowid,
    };
  },

  // Execute transactional block
  transaction(fn) {
    const raw = initDb();
    if (isPostgres) {
      return async (...args) => {
        const client = await raw.connect();
        try {
          await client.query('BEGIN');
          const result = await fn(client, ...args);
          await client.query('COMMIT');
          return result;
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
      };
    }
    return raw.transaction(fn);
  },

  close() {
    if (db) {
      if (isPostgres) {
        db.end();
      } else {
        db.close();
      }
      db = null;
    }
  }
};

module.exports = dbHelper;
