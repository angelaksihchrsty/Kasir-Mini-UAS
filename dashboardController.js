const db = require("../config/database");

async function adminSummary(req, res, next) {
  try {
    const [[products]] = await db.execute(
      "SELECT COUNT(*) AS total_produk FROM products"
    );

    const [[categories]] = await db.execute(
      "SELECT COUNT(*) AS total_kategori FROM categories"
    );

    const [[stock]] = await db.execute(
      "SELECT COALESCE(SUM(stok), 0) AS total_stok FROM products"
    );

    const [[sales]] = await db.execute(
      `SELECT
        COUNT(*) AS total_transaksi,
        COALESCE(SUM(total), 0) AS total_penjualan
       FROM transactions`
    );

    res.json({
      total_produk: products.total_produk,
      total_kategori: categories.total_kategori,
      total_stok: stock.total_stok,
      total_transaksi: sales.total_transaksi,
      total_penjualan: sales.total_penjualan
    });

  } catch (e) {
    console.error("ERROR ADMIN SUMMARY:", e);
    next(e);
  }
}

async function cashierSummary(req, res, next) {
  try {
    const [[sales]] = await db.execute(
      `SELECT
        COUNT(*) AS total_transaksi,
        COALESCE(SUM(total), 0) AS total_penjualan
       FROM transactions
       WHERE id_user = ?`,
      [req.session.user.id_user]
    );

    res.json(sales);

  } catch (e) {
    console.error("ERROR CASHIER SUMMARY:", e);
    next(e);
  }
}

module.exports = { adminSummary, cashierSummary };

