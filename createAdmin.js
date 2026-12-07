require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../config/database");

async function main() {
  const username = process.argv[2] || "admin";
  const password = process.argv[3] || "admin123";
  const nama = process.argv[4] || "Administrator";
  const hash = await bcrypt.hash(password, 10);
  await db.execute(
    `INSERT INTO users (nama, username, password, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE nama = VALUES(nama), password = VALUES(password), role = 'admin'`,
    [nama, username, hash]
  );
  console.log(`Akun admin siap. Username: ${username}`);
  await db.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
