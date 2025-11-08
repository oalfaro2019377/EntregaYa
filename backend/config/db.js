const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'entregaya',
  password: 'Gat_kara12',
  port: 5432,
});

module.exports = pool;
