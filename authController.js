const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Username dan password wajib diisi." });

    const user = await userModel.findByUsername(username);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Username atau password salah." });
    }

    req.session.user = { id_user: user.id_user, nama: user.nama, username: user.username, role: user.role };
    res.json({ message: "Login berhasil.", user: req.session.user });
  } catch (error) { next(error); }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie("pos_session");
    res.json({ message: "Logout berhasil." });
  });
}

function me(req, res) {
  if (!req.session.user) return res.status(401).json({ message: "Belum login." });
  res.json({ user: req.session.user });
}

module.exports = { login, logout, me };
