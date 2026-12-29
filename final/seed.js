require("dotenv").config();

const mongoose = require("mongoose");

const Product = require("./models/Product");


const products = [

    {
        name: "Portable Light",
        price: 3000,
        category: "Desk Essentials",
        image: "/images/0003_PopLight_Pine3.jpg",
        description: "A portable light with a minimal design for everyday desk and personal spaces.",
        stock: 10
    },

    {
        name: "Desk Laptop stand wood",
        price: 4000,
        category: "Desk Essentials",
        image: "/images/0002_DeskLaptopStand-2.webp",
        description: "A wooden laptop stand designed for modern workspaces.",
        stock: 10
    },

    {
        name: "POP Phone BubbleGum",
        price: 3500,
        category: "Mobile Accessories",
        image: "/images/0001_PopPhone_BubbleGum_2.webp",
        description: "A distinctive POP Phone accessory with a BubbleGum finish.",
        stock: 10
    },

    {
        name: "POP Phone Mirror",
        price: 3400,
        category: "Mobile Accessories",
        image: "/images/PopPhone_Mirror_5.webp",
        description: "A POP Phone accessory featuring a mirror finish.",
        stock: 10
    },

    {
        name: "Slide Card Wallet | Magnetic",
        price: 2400,
        category: "Everyday Carry",
        image: "/images/SlideCardWallet-Black_34_withphone_422ac799-873c-4744-98d2-31e4a9dfe703.webp",
        description: "A magnetic card wallet designed for convenient everyday carrying.",
        stock: 10
    },

    {
        name: "Classic Case for iphone 18",
        price: 1200,
        category: "Mobile Accessories",
        image: "/images/ReClassic_P10_3_4_Tan.webp",
        description: "A classic protective case with a minimal appearance.",
        stock: 10
    },

    {
        name: "Active Case for iPhone 18",
        price: 1000,
        category: "Mobile Accessories",
        image: "/images/Active_P10_3_4_Navy.webp",
        description: "An active-style protective accessory for everyday phone use.",
        stock: 10
    },

    {
        name: "Neo Case for iPhone 18",
        price: 900,
        category: "Mobile Accessories",
        image: "/images/NeoCase_P10_3_4_Black.webp",
        description: "A minimal black protective phone case.",
        stock: 3
    },

    {
        name: "(Re)Clear Case for iPhone 18",
        price: 900,
        category: "Mobile Accessories",
        image: "/images/ReClear_P10_3_4.webp",
        description: "A clear-style protective phone case.",
        stock: 10
    },

    {
        name: "Find It Card Duo",
        price: 1300,
        category: "Everyday Carry",
        image: "/images/FinditCardDuo_113.webp",
        description: "A compact everyday carrying accessory.",
        stock: 0
    }

];


async function seedDatabase() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to MongoDB");


        // Remove all previous products
        await Product.deleteMany({});


        // Insert exactly P = 10 products (N = 27)
        await Product.insertMany(products);


        console.log(`Successfully inserted ${products.length} products.`);

    } catch (error) {

        console.error("Database seeding failed:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}


seedDatabase();