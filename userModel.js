const db = require("../config/database");

async function findByUsername(username) {
  const [rows] = await db.execute(
    "SELECT id_user, nama, username, password, role FROM users WHERE username = ? LIMIT 1",
    [username]
  );
  return rows[0];
}

module.exports = { findByUsername };
