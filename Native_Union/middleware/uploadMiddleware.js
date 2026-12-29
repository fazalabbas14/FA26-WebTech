const multer = require("multer");

const path = require("path");

const fs = require("fs");

const { randomUUID } = require("crypto");

const uploadDirectory = path.join(
    __dirname,
    "../public/uploads"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDirectory);

    },

    filename: (req, file, cb) => {

        const extensions = {

            "image/jpeg": ".jpg",

            "image/png": ".png",

            "image/webp": ".webp"

        };

        const extension = extensions[file.mimetype];

        cb(null, randomUUID() + extension);

    }

});

const fileFilter = (req, file, cb) => {

    const allowedTypes = [

        "image/jpeg",

        "image/png",

        "image/webp"

    ];

    if (allowedTypes.includes(file.mimetype)) {

        return cb(null, true);

    }

    cb(new Error("Only JPG, PNG and WEBP images are allowed."));

};

const upload = multer({

    storage,

    limits: {

        fileSize: 5 * 1024 * 1024

    },

    fileFilter

});

module.exports = upload;