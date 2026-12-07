const model = require("../models/productModel");

async function index(req, res, next) {
  try { res.json(await model.getAll()); } catch (e) { next(e); }
}
async function store(req, res, next) {
  try {
    const { nama_product, id_category, barcode, harga, stok } = req.body;
    if (!nama_product?.trim() || !Number.isFinite(Number(harga)) || Number(harga) < 0 ||
        !Number.isInteger(Number(stok)) || Number(stok) < 0) {
      return res.status(400).json({ message: "Nama, harga, atau stok tidak valid." });
    }
    const id = await model.create({ nama_product: nama_product.trim(), id_category, barcode, harga: Number(harga), stok: Number(stok) });
    res.status(201).json({ message: "Produk ditambahkan.", id_product: id });
  } catch (e) { next(e); }
}
async function update(req, res, next) {
  try {
    const { nama_product, id_category, barcode, harga, stok } = req.body;
    if (!nama_product?.trim() || !Number.isFinite(Number(harga)) || Number(harga) < 0 ||
        !Number.isInteger(Number(stok)) || Number(stok) < 0) {
      return res.status(400).json({ message: "Nama, harga, atau stok tidak valid." });
    }
    const affected = await model.update(req.params.id, { nama_product: nama_product.trim(), id_category, barcode, harga: Number(harga), stok: Number(stok) });
    if (!affected) return res.status(404).json({ message: "Produk tidak ditemukan atau tidak berubah." });
    res.json({ message: "Produk diperbarui." });
  } catch (e) { next(e); }
}
async function destroy(req, res, next) {
  try {
    const affected = await model.remove(req.params.id);
    if (!affected) return res.status(404).json({ message: "Produk tidak ditemukan." });
    res.json({ message: "Produk dihapus." });
  } catch (e) {
    if (e.code === "ER_ROW_IS_REFERENCED_2") return res.status(409).json({ message: "Produk sudah tercatat dalam transaksi dan tidak dapat dihapus." });
    next(e);
  }
}
module.exports = { index, store, update, destroy };
