const model = require("../models/categoryModel");

async function index(req, res, next) {
  try { res.json(await model.getAll()); } catch (e) { next(e); }
}
async function store(req, res, next) {
  try {
    const { nama_category, deskripsi } = req.body;
    if (!nama_category?.trim()) return res.status(400).json({ message: "Nama kategori wajib diisi." });
    const id = await model.create(nama_category.trim(), deskripsi);
    res.status(201).json({ message: "Kategori ditambahkan.", id_category: id });
  } catch (e) { next(e); }
}
async function update(req, res, next) {
  try {
    const { nama_category, deskripsi } = req.body;
    if (!nama_category?.trim()) return res.status(400).json({ message: "Nama kategori wajib diisi." });
    const affected = await model.update(req.params.id, nama_category.trim(), deskripsi);
    if (!affected) return res.status(404).json({ message: "Kategori tidak ditemukan." });
    res.json({ message: "Kategori diperbarui." });
  } catch (e) { next(e); }
}
async function destroy(req, res, next) {
  try {
    const affected = await model.remove(req.params.id);
    if (!affected) return res.status(404).json({ message: "Kategori tidak ditemukan." });
    res.json({ message: "Kategori dihapus." });
  } catch (e) {
    if (e.code === "ER_ROW_IS_REFERENCED_2") return res.status(409).json({ message: "Kategori masih digunakan oleh produk." });
    next(e);
  }
}
module.exports = { index, store, update, destroy };
