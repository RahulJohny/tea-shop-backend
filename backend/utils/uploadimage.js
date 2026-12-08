const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer) => {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'tea-shop/products',
                resource_type: 'image'
            },
            (error, result) => {

                if (error) {
                    console.error('Cloudinary Upload Error:', error);
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

module.exports = uploadImage;