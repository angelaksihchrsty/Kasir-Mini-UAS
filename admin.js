
const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(n);

async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Permintaan gagal.");
  }

  return data;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// MENAMPILKAN DASHBOARD ADMIN
async function loadAdmin() {
  const me = await api("/api/auth/me");

  if (me.user.role !== "admin") {
    location.href = "/cashier";
    return;
  }

  document.getElementById("welcome").textContent =
    `Selamat datang, ${me.user.nama}`;

  // Mengambil ringkasan dashboard
  const summary = await api("/api/admin/dashboard");

  document.getElementById("totalProduk").textContent =
    summary.total_produk;

  document.getElementById("totalKategori").textContent =
    summary.total_kategori;

  document.getElementById("totalStok").textContent =
    summary.total_stok;

  document.getElementById("totalTransaksi").textContent =
    summary.total_transaksi;

  document.getElementById("totalPenjualan").textContent =
    rupiah(summary.total_penjualan);

  // Menampilkan daftar produk
  const products = await api("/api/products");

  document.getElementById("productsBody").innerHTML =
    products.map(p => `
      <tr>
        <td>${escapeHtml(p.nama_product)}</td>
        <td>${escapeHtml(p.nama_category || "-")}</td>
        <td>${rupiah(p.harga)}</td>
        <td>${p.stok}</td>
        <td>
          <button class="small danger"
            onclick="deleteProduct(${p.id_product})">
            Hapus
          </button>
        </td>
      </tr>
    `).join("");

  // Menampilkan daftar transaksi
  const transactions = await api("/api/transactions");

  document.getElementById("transactionsBody").innerHTML =
    transactions.map(t => `
      <tr>
        <td>${escapeHtml(t.nomor_invoice)}</td>
        <td>${escapeHtml(t.nama_kasir)}</td>
        <td>${new Date(t.tanggal).toLocaleString("id-ID")}</td>
        <td>${rupiah(t.total)}</td>
      </tr>
    `).join("");
}

// MENAMBAHKAN PRODUK
document.getElementById("productForm").addEventListener("submit", async e => {
  e.preventDefault();

  const f = new FormData(e.target);

  try {
    await api("/api/products", {
      method: "POST",
      body: JSON.stringify({
        nama_product: f.get("nama_product"),
        harga: Number(f.get("harga")),
        stok: Number(f.get("stok"))
      })
    });

    e.target.reset();

    document.getElementById("message").textContent =
      "Produk berhasil ditambahkan.";

    await loadAdmin();

  } catch (err) {
    document.getElementById("message").textContent = err.message;
  }
});

// MENGHAPUS PRODUK
async function deleteProduct(id) {
  if (!confirm("Hapus produk ini?")) return;

  try {
    await api(`/api/products/${id}`, {
      method: "DELETE"
    });

    await loadAdmin();

  } catch (e) {
    alert(e.message);
  }
}

// LOGOUT
document.getElementById("logoutBtn").onclick = async () => {
  await api("/api/auth/logout", {
    method: "POST"
  });

  location.href = "/";
};

// MENJALANKAN DASHBOARD
loadAdmin().catch(e => {
  if (e.message.toLowerCase().includes("login")) {
    location.href = "/";
  } else {
    alert(e.message);
  }
});
