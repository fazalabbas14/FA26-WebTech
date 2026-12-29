const Product = require("../models/Product");

const Category = require("../models/Category");

const User = require("../models/User");

const Order = require("../models/Order");

const mongoose = require("mongoose");

// Helpers
const slugify = value => value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const dashboardLayout = "layouts/admin";

// ================= DASHBOARD =================

exports.getDashboard = async (req, res, next) => {

    try {

        const [
            productCount,
            categoryCount,
            customerCount,
            orderCount,
            pendingOrders,
            recentOrders,
            deliveredRevenue
        ] = await Promise.all([

            Product.countDocuments(),

            Category.countDocuments(),

            User.countDocuments({ role: "customer" }),

            Order.countDocuments(),

            Order.countDocuments({ orderStatus: "Processing" }),

            Order.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("user", "name email")
                .lean(),

            Order.aggregate([
                { $match: { orderStatus: "Delivered" } },
                { $group: { _id: null, total: { $sum: "$totalAmount" } } }
            ])

        ]);

        res.render("admin/dashboard", {

            layout: dashboardLayout,

            pageTitle: "Admin Dashboard",

            productCount,

            categoryCount,

            customerCount,

            orderCount,

            pendingOrders,

            recentOrders,

            revenue: deliveredRevenue[0]?.total || 0

        });

    } catch (error) {

        next(error);

    }

};

// ================= PRODUCT LIST =================

exports.getProducts = async (req, res, next) => {

    try {

        const products = await Product.find()

            .populate("category", "name")

            .sort({ createdAt: -1 })

            .lean();

        res.render("admin/products", {

            layout: dashboardLayout,

            pageTitle: "Manage Products",

            products

        });

    } catch (error) {

        next(error);

    }

};

// ================= NEW PRODUCT FORM =================

exports.getNewProduct = async (req, res, next) => {

    try {

        const categories = await Category.find().sort({ name: 1 }).lean();

        res.render("admin/product-form", {

            layout: dashboardLayout,

            pageTitle: "Add Product",

            product: {},

            categories

        });

    } catch (error) {

        next(error);

    }

};

// ================= CREATE PRODUCT =================

exports.createProduct = async (req, res, next) => {

    try {

        const {
            name,
            slug,
            category,
            price,
            stock,
            summary,
            description,
            designMaterials,
            features,
            closingDescription
        } = req.body;

        if (
            !name?.trim() ||
            !category ||
            !req.file ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {

            return res.status(400).send(
                "Please provide valid product details and an image."
            );

        }

        const validCategory = await Category.findById(category);

        if (!validCategory) {

            return res.status(400).send("Invalid category.");

        }

        const product = new Product({

            name: name.trim(),

            slug: slugify(slug || name),

            category,

            price: Number(price),

            stock: Number(stock),

            image: `/uploads/${req.file.filename}`,

            imageAlt: name.trim(),

            summary: summary || "",

            description: description
                ? description.split("\n").map(x => x.trim()).filter(Boolean)
                : [],

            designMaterials: designMaterials || "",

            features: features
                ? features.split("\n").map(x => x.trim()).filter(Boolean)
                : [],

            closingDescription: closingDescription || "",

            isFeatured: req.body.isFeatured === "on",

            isActive: req.body.isActive === undefined
                ? true
                : req.body.isActive === "on"

        });

        await product.save();

        res.redirect("/admin/products");

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).send("Product slug already exists.");

        }

        next(error);

    }

};

// ================= EDIT PRODUCT FORM =================

exports.getEditProduct = async (req, res, next) => {

    try {

        const product = await Product.findById(req.params.id).lean();

        if (!product) {

            return res.status(404).send("Product Not Found");

        }

        const categories = await Category.find().sort({ name: 1 }).lean();

        res.render("admin/product-form", {

            layout: dashboardLayout,

            pageTitle: "Edit Product",

            product,

            categories

        });

    } catch (error) {

        next(error);

    }

};

// ================= UPDATE PRODUCT =================

exports.updateProduct = async (req, res, next) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {

            return res.status(404).send("Product Not Found");

        }

        const {
            name,
            slug,
            category,
            price,
            stock
        } = req.body;

        if (
            !name?.trim() ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0 ||
            !mongoose.Types.ObjectId.isValid(category)
        ) {

            return res.status(400).send("Invalid product information.");

        }

        const validCategory = await Category.findById(category);

        if (!validCategory) {

            return res.status(400).send("Invalid category.");

        }

        product.name = name.trim();

        product.slug = slugify(slug || name);

        product.category = category;

        product.price = Number(price);

        product.stock = Number(stock);

        product.summary = req.body.summary || "";

        product.description = req.body.description
            ? req.body.description.split("\n").map(x => x.trim()).filter(Boolean)
            : [];

        product.designMaterials = req.body.designMaterials || "";

        product.features = req.body.features
            ? req.body.features.split("\n").map(x => x.trim()).filter(Boolean)
            : [];

        product.closingDescription = req.body.closingDescription || "";

        product.isFeatured = req.body.isFeatured === "on";

        product.isActive = req.body.isActive === "on";

        if (req.file) {

            product.image = `/uploads/${req.file.filename}`;

            product.imageAlt = product.name;

        }

        await product.save();

        res.redirect("/admin/products");

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).send("Product slug already exists.");

        }

        next(error);

    }

};

// ================= DELETE PRODUCT =================

exports.deleteProduct = async (req, res, next) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {

            return res.status(404).send("Product Not Found");

        }

        // Soft deletion preserves existing order references
        product.isActive = false;

        await product.save();

        res.redirect("/admin/products");

    } catch (error) {

        next(error);

    }

};

// ================= CATEGORY LIST =================

exports.getCategories = async (req, res, next) => {

    try {

        const categories = await Category.find()
            .sort({ name: 1 })
            .lean();

        res.render("admin/categories", {

            layout: dashboardLayout,

            pageTitle: "Manage Categories",

            categories

        });

    } catch (error) {

        next(error);

    }

};

// ================= CATEGORY FORM =================

exports.getCategoryForm = async (req, res, next) => {

    try {

        const category = req.params.id
            ? await Category.findById(req.params.id).lean()
            : {};

        if (req.params.id && !category) {

            return res.status(404).send("Category Not Found");

        }

        res.render("admin/category-form", {

            layout: dashboardLayout,

            pageTitle: req.params.id ? "Edit Category" : "Add Category",

            category

        });

    } catch (error) {

        next(error);

    }

};

// ================= CREATE CATEGORY =================

exports.createCategory = async (req, res, next) => {

    try {

        const name = (req.body.name || "").trim();

        if (!name) {

            return res.status(400).send("Category name is required.");

        }

        await Category.create({

            name,

            slug: slugify(name),

            description: req.body.description || ""

        });

        res.redirect("/admin/categories");

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).send("Category already exists.");

        }

        next(error);

    }

};

// ================= UPDATE CATEGORY =================

exports.updateCategory = async (req, res, next) => {

    try {

        const category = await Category.findById(req.params.id);

        if (!category) {

            return res.status(404).send("Category Not Found");

        }

        const name = (req.body.name || "").trim();

        if (!name) {

            return res.status(400).send("Category name is required.");

        }

        category.name = name;

        category.slug = slugify(req.body.slug || name);

        category.description = req.body.description || "";

        await category.save();

        res.redirect("/admin/categories");

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).send("Category slug already exists.");

        }

        next(error);

    }

};

// ================= DELETE CATEGORY =================

exports.deleteCategory = async (req, res, next) => {

    try {

        const category = await Category.findById(req.params.id);

        if (!category) {

            return res.status(404).send("Category Not Found");

        }

        const productCount = await Product.countDocuments({

            category: category._id

        });

        if (productCount > 0) {

            return res.status(409).send(
                "Cannot delete a category that contains products."
            );

        }

        await category.deleteOne();

        res.redirect("/admin/categories");

    } catch (error) {

        next(error);

    }

};

// ================= ORDER LIST =================

exports.getOrders = async (req, res, next) => {

    try {

        const orders = await Order.find()

            .populate("user", "name email")

            .sort({ createdAt: -1 })

            .lean();

        res.render("admin/orders", {

            layout: dashboardLayout,

            pageTitle: "Manage Orders",

            orders

        });

    } catch (error) {

        next(error);

    }

};

// ================= ORDER DETAILS =================

exports.getAdminOrderDetails = async (req, res, next) => {

    try {

        const order = await Order.findById(req.params.id)

            .populate("user", "name email")

            .lean();

        if (!order) {

            return res.status(404).send("Order Not Found");

        }

        res.render("admin/order-details", {

            layout: dashboardLayout,

            pageTitle: "Order Details",

            order

        });

    } catch (error) {

        next(error);

    }

};

// ================= UPDATE ORDER STATUS =================

exports.updateOrderStatus = async (req, res, next) => {
    try {
        const allowedStatuses = [
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        const { orderStatus } = req.body;

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).send("Invalid order status.");
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            const error = new Error("Order Not Found");
            error.status = 404;
            throw error;
        }

        if (order.orderStatus === "Cancelled") {
            throw new Error("This order has already been cancelled.");
        }

        if (
            orderStatus === "Cancelled" &&
            order.orderStatus !== "Processing"
        ) {
            throw new Error(
                "Only processing orders can be cancelled."
            );
        }

        if (orderStatus === "Cancelled") {
            for (const item of order.items) {
                await Product.updateOne(
                    { _id: item.product },
                    { $inc: { stock: item.quantity } }
                );
            }
        }

        order.orderStatus = orderStatus;

        if (orderStatus === "Delivered") {
            order.paymentStatus = "Paid";
        }

        await order.save();

        res.redirect(`/admin/orders/${req.params.id}`);

    } catch (error) {
        next(error);
    }
};

// ================= CUSTOMER LIST =================

exports.getCustomers = async (req, res, next) => {

    try {

        const customers = await User.find({

            role: "customer"

        })

        .select("name email phone createdAt")

        .sort({ createdAt: -1 })

        .lean();

        res.render("admin/customers", {

            layout: dashboardLayout,

            pageTitle: "Manage Customers",

            customers

        });

    } catch (error) {

        next(error);

    }

};