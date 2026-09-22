const pool = require('./src/config/db');

async function test() {
  try {
    const res = await pool.query(`SELECT * FROM utilisateurs LIMIT 5`);
    console.log("Utilisateurs:", res.rows);
  } catch(e) {
    console.error("DB Error:", e);
  } finally {
    pool.end();
  }
}
test();
