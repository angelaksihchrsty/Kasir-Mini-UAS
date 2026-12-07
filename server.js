require("dotenv").config();
console.log("SERVER POS YANG AKTIF - VERSI TERBARU");
console.log("LOKASI PROJECT:", __dirname);

const express = require("express");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const path = require("path");
const pool = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const cashierRoutes = require("./routes/cashierRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const { attachUser } = require("./middleware/authMiddleware");

const app = express();
const sessionStore = new MySQLStore({}, pool);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  key: "pos_session",
  secret: process.env.SESSION_SECRET || "development-secret-change-this",
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: false, maxAge: 8 * 60 * 60 * 1000 }
}));

app.use(express.static(path.join(__dirname, "public")));
app.use(attachUser);

app.get("/api/admin/dashboard", (req, res, next) => {
  console.log("REQUEST DASHBOARD MASUK KE SERVER");
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cashier", cashierRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);

app.get("/", (req, res) => {
  if (!req.session.user) return res.sendFile(path.join(__dirname, "views/login.html"));
  return res.redirect(req.session.user.role === "admin" ? "/admin" : "/cashier");
});
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "views/admin/dashboard.html")));
app.get("/cashier", (req, res) => res.sendFile(path.join(__dirname, "views/cashier/pos.html")));

app.use((req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan." }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Terjadi kesalahan pada server." });
});

const PORT = process.env.PORT || 3000;
pool.query("SELECT 1")
  .then(() => app.listen(PORT, () => console.log(`POS berjalan di http://localhost:${PORT}`)))
  .catch((err) => {
    console.error("Koneksi database gagal:", err.message);
    process.exit(1);
  });
