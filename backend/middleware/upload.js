
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const uploadPath = path.join(__dirname, '../uploads');

fs.mkdirSync(uploadPath, { recursive: true });

const extensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const fileName =
            crypto.randomUUID() +
            extensions[file.mimetype];

        cb(null, fileName);
    }

});

const upload = multer({
    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        if (extensions[file.mimetype]) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, PNG and WEBP allowed'));
        }

    }
});

module.exports = upload;
