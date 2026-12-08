// const multer = require('multer');

// const upload = multer({
//     storage: multer.memoryStorage(),

//     limits: {
//         fileSize: 5 * 1024 * 1024
//     },

//     fileFilter: (req, file, cb) => {

//         const allowedTypes = [
//             'image/jpeg',
//             'image/png',
//             'image/webp'
//         ];

//         if (allowedTypes.includes(file.mimetype)) {
//             cb(null, true);
//         } else {
//             cb(new Error('Invalid image format'));
//         }
//     }
// });

// module.exports = upload;


const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;