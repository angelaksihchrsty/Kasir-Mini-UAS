const db = require("../config/database");

async function checkout(userId, items, paid) {
  if (!Array.isArray(items) || items.length === 0) throw new Error("Keranjang masih kosong.");
  if (!Number.isFinite(Number(paid)) || Number(paid) < 0) throw new Error("Nominal pembayaran tidak valid.");

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    let total = 0;
    const checkedItems = [];

    for (const item of items) {
      const productId = Number(item.id_product);
      const quantity = Number(item.jumlah);
      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        throw new Error("Produk atau jumlah barang tidak valid.");
      }

      const [rows] = await connection.execute(
        "SELECT id_product, nama_product, harga, stok FROM products WHERE id_product = ? FOR UPDATE",
        [productId]
      );
      const product = rows[0];
      if (!product) throw new Error(`Produk dengan ID ${productId} tidak ditemukan.`);
      if (product.stok < quantity) throw new Error(`Stok ${product.nama_product} tidak mencukupi.`);

      const price = Number(product.harga);
      const subtotal = price * quantity;
      total += subtotal;
      checkedItems.push({ product, quantity, price, subtotal });
    }

    const payment = Number(paid);
    if (payment < total) throw new Error("Pembayaran kurang dari total belanja.");

    const invoice = `INV-${Date.now()}`;
    const change = payment - total;
    const [transactionResult] = await connection.execute(
      `INSERT INTO transactions (id_user, nomor_invoice, tanggal, total, pembayaran, kembalian)
       VALUES (?, ?, NOW(), ?, ?, ?)`,
      [userId, invoice, total, payment, change]
    );

    for (const item of checkedItems) {
      await connection.execute(
        `INSERT INTO transaction_details (id_transaction, id_product, jumlah, harga, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [transactionResult.insertId, item.product.id_product, item.quantity, item.price, item.subtotal]
      );
      await connection.execute(
        "UPDATE products SET stok = stok - ? WHERE id_product = ?",
        [item.quantity, item.product.id_product]
      );
    }

    await connection.commit();
    return { id_transaction: transactionResult.insertId, nomor_invoice: invoice, total, pembayaran: payment, kembalian: change };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { checkout };
