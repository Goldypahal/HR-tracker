require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pool.query('SELECT * FROM buses LIMIT 1')
  .then(r => {
    if (r.rows.length > 0) console.log('Buses keys:', Object.keys(r.rows[0]));
    else console.log('Buses table is empty');
    pool.end();
  })
  .catch(e => { console.error(e); pool.end(); });
