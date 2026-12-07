const db = require("../config/database");

async function getAll() {
  const [rows] = await db.execute(`
    SELECT t.*, u.nama AS nama_kasir
    FROM transactions t JOIN users u ON u.id_user = t.id_user
    ORDER BY t.tanggal DESC
  `);
  return rows;
}
async function getByUser(userId) {
  const [rows] = await db.execute(
    `SELECT * FROM transactions WHERE id_user = ? ORDER BY tanggal DESC`, [userId]
  );
  return rows;
}
async function getDetails(transactionId) {
  const [rows] = await db.execute(`
    SELECT td.*, p.nama_product
    FROM transaction_details td
    JOIN products p ON p.id_product = td.id_product
    WHERE td.id_transaction = ?
  `, [transactionId]);
  return rows;
}
module.exports = { getAll, getByUser, getDetails };
