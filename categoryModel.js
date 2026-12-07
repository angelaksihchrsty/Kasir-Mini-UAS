const db = require("../config/database");

async function getAll() {
  const [rows] = await db.execute("SELECT * FROM categories ORDER BY nama_category");
  return rows;
}
async function create(name, description) {
  const [result] = await db.execute(
    "INSERT INTO categories (nama_category, deskripsi) VALUES (?, ?)",
    [name, description || null]
  );
  return result.insertId;
}
async function update(id, name, description) {
  const [result] = await db.execute(
    "UPDATE categories SET nama_category = ?, deskripsi = ? WHERE id_category = ?",
    [name, description || null, id]
  );
  return result.affectedRows;
}
async function remove(id) {
  const [result] = await db.execute("DELETE FROM categories WHERE id_category = ?", [id]);
  return result.affectedRows;
}
module.exports = { getAll, create, update, remove };
