const db = require("../config/database");

async function getAll() {
  const [rows] = await db.execute(`
    SELECT p.*, c.nama_category
    FROM products p
    LEFT JOIN categories c ON c.id_category = p.id_category
    ORDER BY p.nama_product
  `);
  return rows;
}
async function create(data) {
  const [result] = await db.execute(
    `INSERT INTO products (id_category, nama_product, barcode, harga, stok)
     VALUES (?, ?, ?, ?, ?)`,
    [data.id_category || null, data.nama_product, data.barcode || null, data.harga, data.stok]
  );
  return result.insertId;
}
async function update(id, data) {
  const [result] = await db.execute(
    `UPDATE products SET id_category = ?, nama_product = ?, barcode = ?, harga = ?, stok = ?
     WHERE id_product = ?`,
    [data.id_category || null, data.nama_product, data.barcode || null, data.harga, data.stok, id]
  );
  return result.affectedRows;
}
async function remove(id) {
  const [result] = await db.execute("DELETE FROM products WHERE id_product = ?", [id]);
  return result.affectedRows;
}
module.exports = { getAll, create, update, remove };
