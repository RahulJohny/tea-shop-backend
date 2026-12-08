const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer) => {

    return new Promise((resolve, reject) => {

        const config = cloudinary.config();

        console.log('Cloudinary Upload Config:', {
            cloudName: !!config.cloud_name,
            apiKey: !!config.api_key,
            apiSecret: !!config.api_secret
        });

        if (!config.cloud_name ||
            !config.api_key ||
            !config.api_secret) {

            return reject(
                new Error('Cloudinary configuration missing')
            );
        }

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'tea-shop/products',
                resource_type: 'image'
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.on('error', reject);

        stream.end(buffer);
    });
};

module.exports = uploadImage;