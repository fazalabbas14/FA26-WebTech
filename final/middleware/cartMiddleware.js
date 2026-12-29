module.exports = (req, res, next) => {
  const cart = req.session.cart || [];

  res.locals.cartCount = cart.reduce(
    (total, item) => total + item.qty,
    0
  );

  res.locals.flash = {
    success: req.flash("success"),
    error: req.flash("error")
  };

  next();
};