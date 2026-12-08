const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer) => {

    return new Promise((resolve, reject) => {

        console.log('Cloudinary Upload Config:', {
            cloudName: !!cloudinary.config().cloud_name,
            apiKey: !!cloudinary.config().api_key,
            apiSecret: !!cloudinary.config().api_secret
        });

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'tea-shop/products',
                resource_type: 'image'
            },
            (error, result) => {

                if (error) {
                    console.error('Cloudinary Error:', error);
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

module.exports = uploadImage;