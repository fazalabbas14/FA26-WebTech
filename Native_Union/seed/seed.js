require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/db");

const Category = require("../models/Category");

const Product = require("../models/Product");

const products = require("../data/sampleProduct");

// Categories for Native Union
const categories = [

    {
        name: "DESK ESSENTIALS",
        slug: "desk",
        description: "Accessories for desks and workspaces."
    },

    {
        name: "MOBILE ACCESSORIES",
        slug: "mobile",
        description: "Accessories for smartphones and mobile devices."
    },

    {
        name: "EVERYDAY CARRY",
        slug: "carry",
        description: "Accessories designed for everyday carrying."
    }

];

async function seedDatabase() {

    try {

        await connectDB();

        console.log("Starting database seeding...");

        // ================= CREATE CATEGORIES =================

        const categoryMap = new Map();

        for (const categoryData of categories) {

            const category = await Category.findOneAndUpdate(

                { slug: categoryData.slug },

                {
                    $set: {
                        ...categoryData,
                        isActive: true
                    }
                },

                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }

            );

            categoryMap.set(
                categoryData.slug,
                category._id
            );

        }

        console.log("Categories imported successfully.");

        // ================= CREATE PRODUCTS =================

        for (const productData of products) {

            const {

                category: categorySlug,

                categoryLabel,

                ...productFields

            } = productData;

            const categoryId = categoryMap.get(categorySlug);

            if (!categoryId) {

                throw new Error(
                    `Category not found: ${categorySlug}`
                );

            }

            await Product.findOneAndUpdate(

                { slug: productFields.slug },

                {
                    $set: {

                        ...productFields,

                        category: categoryId,

                        isActive: true,

                        isFeatured: productFields.isFeatured ?? true
                    }
                },

                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }

            );

        }

        console.log("All products imported successfully!");

        console.log(`Total products processed: ${products.length}`);

    } catch (error) {

        console.error("Database seeding failed:");

        console.error(error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

        console.log("Database connection closed.");

    }

}

seedDatabase();