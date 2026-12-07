const model = require("../models/transactionModel");
const checkoutService = require("../services/checkoutService");

async function checkout(req, res, next) {
  try {
    const result = await checkoutService.checkout(req.session.user.id_user, req.body.items, req.body.pembayaran);
    res.status(201).json({ message: "Checkout berhasil.", transaction: result });
  } catch (e) {
    if (["Keranjang masih kosong.", "Nominal pembayaran tidak valid.", "Pembayaran kurang dari total belanja."].includes(e.message) ||
        e.message.startsWith("Produk") || e.message.startsWith("Stok")) {
      return res.status(400).json({ message: e.message });
    }
    next(e);
  }
}
async function index(req, res, next) {
  try {
    const rows = req.session.user.role === "admin"
      ? await model.getAll()
      : await model.getByUser(req.session.user.id_user);
    res.json(rows);
  } catch (e) { next(e); }
}
async function receipt(req, res, next) {
  try {
    const transactionId = Number(req.params.id);
    const [rows] = await require("../config/database").execute(
      "SELECT * FROM transactions WHERE id_transaction = ?", [transactionId]
    );
    const transaction = rows[0];
    if (!transaction) return res.status(404).json({ message: "Transaksi tidak ditemukan." });
    if (req.session.user.role !== "admin" && transaction.id_user !== req.session.user.id_user) {
      return res.status(403).json({ message: "Tidak dapat melihat transaksi pengguna lain." });
    }
    const details = await model.getDetails(transactionId);
    res.json({ transaction, details });
  } catch (e) { next(e); }
}
module.exports = { checkout, index, receipt };
