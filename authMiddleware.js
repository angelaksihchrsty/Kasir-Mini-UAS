function attachUser(req, res, next) {
  res.locals.user = req.session?.user || null;
  next();
}

function requireLogin(req, res, next) {
  if (!req.session?.user) return res.status(401).json({ message: "Silakan login terlebih dahulu." });
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session?.user) return res.status(401).json({ message: "Silakan login terlebih dahulu." });
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).json({ message: "Anda tidak memiliki hak akses." });
    }
    next();
  };
}

module.exports = { attachUser, requireLogin, requireRole };
