// Check whether user is logged in
exports.requireAuth = (req, res, next) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    next();

};


// Check customer role for customer-only routes
exports.requireCustomer = (req, res, next) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    if (req.session.user.role !== "customer") {
        return res.redirect("/admin/dashboard");
    }

    next();

};


// Prevent logged-in users from visiting login/register
exports.requireGuest = (req, res, next) => {

    if (req.session.user?.role === "customer") {
        return res.redirect("/account");
    }

    if (req.session.user?.role === "admin") {
        return res.redirect("/admin/dashboard");
    }

    next();

};


// Check administrator role
exports.requireAdmin = (req, res, next) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).send("Access Forbidden");
    }

    next();

};