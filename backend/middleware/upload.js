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


const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer, folder) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: folder,
                resource_type: 'image'
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        stream.end(buffer);
    });
};

module.exports = uploadImage;