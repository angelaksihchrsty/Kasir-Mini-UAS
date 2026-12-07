const rupiah = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
let products = [], cart = [];
async function api(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Permintaan gagal.");
  return data;
}
function renderCart() {
  const target = document.getElementById("cartList");
  target.innerHTML = cart.map((item, i) =>
    `<div class="cart-row"><span>${item.nama_product} × ${item.jumlah}</span><span>${rupiah(item.harga * item.jumlah)}</span><button class="small danger" onclick="removeItem(${i})">×</button></div>`
  ).join("") || "<p>Keranjang kosong.</p>";
  document.getElementById("total").textContent = rupiah(cart.reduce((sum, x) => sum + x.harga * x.jumlah, 0));
}
function addItem(id) {
  const p = products.find(x => x.id_product === id);
  if (!p || p.stok < 1) return alert("Stok produk habis.");
  const existing = cart.find(x => x.id_product === id);
  if (existing) {
    if (existing.jumlah >= p.stok) return alert("Jumlah melebihi stok.");
    existing.jumlah++;
  } else cart.push({ id_product: p.id_product, nama_product: p.nama_product, harga: Number(p.harga), jumlah: 1 });
  renderCart();
}
function removeItem(i) { cart.splice(i, 1); renderCart(); }
async function loadCashier() {
  const me = await api("/api/auth/me");
  if (me.user.role !== "kasir") return location.href = "/admin";
  document.getElementById("welcome").textContent = `Selamat datang, ${me.user.nama}`;
  products = await api("/api/products");
  document.getElementById("productList").innerHTML = products.map(p =>
    `<button class="product-button" onclick="addItem(${p.id_product})"><strong>${p.nama_product}</strong><span>${rupiah(p.harga)}</span><small>Stok: ${p.stok}</small></button>`
  ).join("");
  const history = await api("/api/transactions");
  document.getElementById("history").innerHTML = history.map(t =>
    `<p>${t.nomor_invoice} — ${new Date(t.tanggal).toLocaleString("id-ID")} — ${rupiah(t.total)}</p>`
  ).join("") || "<p>Belum ada transaksi.</p>";
}
document.getElementById("checkoutBtn").onclick = async () => {
  const total = cart.reduce((sum, x) => sum + x.harga * x.jumlah, 0);
  try {
    const result = await api("/api/transactions", { method: "POST", body: JSON.stringify({
      items: cart.map(x => ({ id_product: x.id_product, jumlah: x.jumlah })),
      pembayaran: Number(document.getElementById("payment").value)
    }) });
    document.getElementById("message").textContent = `Checkout berhasil. Kembalian: ${rupiah(result.transaction.kembalian)}`;
    document.getElementById("receipt").innerHTML = `<div class="receipt"><h3>STRUK PENJUALAN</h3><p>${result.transaction.nomor_invoice}</p><p>Total: ${rupiah(result.transaction.total)}</p><p>Bayar: ${rupiah(result.transaction.pembayaran)}</p><p>Kembali: ${rupiah(result.transaction.kembalian)}</p><button onclick="window.print()">Cetak Struk</button></div>`;
    cart = []; document.getElementById("payment").value = ""; renderCart(); await loadCashier();
  } catch (e) { document.getElementById("message").textContent = e.message; }
};
document.getElementById("logoutBtn").onclick = async () => { await api("/api/auth/logout", { method: "POST" }); location.href = "/"; };
renderCart(); loadCashier().catch(e => { if (e.message.includes("login")) location.href = "/"; else alert(e.message); });
