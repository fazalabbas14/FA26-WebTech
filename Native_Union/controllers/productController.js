const Product = require("../models/Product");
const Category = require("../models/Category");


// Products displayed per page
const PAGE_SIZE = 8;


// Allowed sorting options
const SORT_OPTIONS = {

    "newest": {
        createdAt: -1
    },

    "price-asc": {
        price: 1
    },

    "price-desc": {
        price: -1
    },

    "name-asc": {
        name: 1
    }

};


// Prevent user input from being interpreted as regex syntax
function escapeRegex(value) {

    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

}


// ================= PRODUCT CATALOGUE =================

async function renderCatalogue(req, res, next, categorySlug = "") {

    try {

        // Read search, category and sorting parameters
        const q = typeof req.query.q === "string"
            ? req.query.q.trim().slice(0, 80)
            : "";

        const selectedCategory = categorySlug ||
            (typeof req.query.category === "string"
                ? req.query.category
                : "");

        const requestedSort = typeof req.query.sort === "string"
            ? req.query.sort
            : "newest";


        // Validate sorting option
        const sort = Object.hasOwn(SORT_OPTIONS, requestedSort)
            ? requestedSort
            : "newest";


        // Read page number
        let page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );


        // Base database filter
        const filter = {
            isActive: true
        };


        // ================= CATEGORY FILTER =================

        let category = null;

        if (selectedCategory) {

            category = await Category.findOne({

                slug: selectedCategory,

                isActive: true

            }).lean();


            if (!category) {

                return res.status(404).send("Category Not Found");

            }


            filter.category = category._id;

        }


        // ================= SEARCH =================

        if (q) {

            const searchRegex = new RegExp(
                escapeRegex(q),
                "i"
            );


            filter.$or = [

                { name: searchRegex },

                { summary: searchRegex },

                { description: searchRegex }

            ];

        }


        // ================= COUNT PRODUCTS =================

        const totalProducts = await Product.countDocuments(filter);


        const totalPages = Math.ceil(
            totalProducts / PAGE_SIZE
        );


        if (totalPages > 0 && page > totalPages) {

            page = totalPages;

        }


        // ================= DATABASE QUERY =================

        const products = await Product.find(filter)

            .populate("category", "name slug")

            .sort(SORT_OPTIONS[sort])

            .skip((page - 1) * PAGE_SIZE)

            .limit(PAGE_SIZE)

            .lean();


        // Retrieve categories for filter controls
        const categories = await Category.find({

            isActive: true

        })

        .sort({ name: 1 })

        .lean();


        // ================= RENDER PAGE =================

        res.render("pages/product-list", {

            pageTitle: category
                ? `${category.name} | Native Union`
                : "All Products | Native Union",

            bodyClass: "product-page",

            pageScript: null,

            products,

            categories,

            filters: {

                q,

                category: selectedCategory,

                sort

            },

            categoryName: category ? category.name : null,

            pagination: {

                page,

                totalPages,

                totalProducts,

                pageSize: PAGE_SIZE

            },

            basePath: category
                ? `/categories/${category.slug}`
                : "/products"

        });


    } catch (error) {

        next(error);

    }

}


// ================= ALL PRODUCTS =================

exports.getAllProducts = (req, res, next) => {

    renderCatalogue(req, res, next);

};


// ================= CATEGORY PRODUCTS =================

exports.getProductsByCategory = (req, res, next) => {

    renderCatalogue(req, res, next, req.params.slug);

};


// ================= FEATURED PRODUCTS =================

exports.getFeaturedProducts = async (req, res, next) => {

    try {

        const products = await Product.find({

            isActive: true,

            isFeatured: true

        })

        .populate("category", "name slug")

        .sort({ createdAt: -1 })

        .limit(10)

        .lean();


        res.render("pages/homepage", {

            pageTitle: "Tech Accessories Reimagined | Native Union",

            bodyClass: "",

            pageScript: "/js/script.js",

            products

        });


    } catch (error) {

        next(error);

    }

};


// ================= SINGLE PRODUCT =================

exports.getProductBySlug = async (req, res, next) => {

    try {

        const product = await Product.findOne({

            slug: req.params.slug,

            isActive: true

        })

        .populate("category", "name slug")

        .lean();


        if (!product) {

            return res.status(404).send("Product Not Found");

        }


        res.render("pages/products", {

            pageTitle: `${product.name} | Native Union`,

            bodyClass: "product-page",

            product

        });


    } catch (error) {

        next(error);

    }

};