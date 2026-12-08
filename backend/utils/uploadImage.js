const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer, folder = 'tea-shop/products') => {

    return new Promise((resolve, reject) => {

        if (!Buffer.isBuffer(buffer)) {
            return reject(new Error('Invalid image buffer'));
        }

        const config = cloudinary.config();

        if (!config.cloud_name ||
            !config.api_key ||
            !config.api_secret) {

            return reject(
                new Error('Cloudinary credentials missing')
            );
        }

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: folder,
                resource_type: 'image'
            },
            (error, result) => {

                if (error) {
                    console.error('Cloudinary Error:', error);
                    return reject(error);
                }

                console.log('Upload Success:', result.secure_url);

                resolve(result);
            }
        );

        stream.on('error', reject);
        stream.end(buffer);
    });
};

module.exports = uploadImage;