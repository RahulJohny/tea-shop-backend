const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer) => {

    return new Promise((resolve, reject) => {

        const config = cloudinary.config();

        console.log('===== IMAGE UPLOAD DEBUG =====');

        console.log('Cloud Name:', config.cloud_name);
        console.log('API Key:', !!config.api_key);
        console.log('API Secret:', !!config.api_secret);
        console.log('Buffer Available:', Buffer.isBuffer(buffer));
        console.log('Buffer Size:', buffer?.length);

        if (!config.cloud_name ||
            !config.api_key ||
            !config.api_secret) {

            return reject(
                new Error('Cloudinary credentials missing')
            );
        }

        if (!Buffer.isBuffer(buffer)) {
            return reject(
                new Error('Invalid image buffer')
            );
        }

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'tea-shop/products',
                resource_type: 'image'
            },
            (error, result) => {

                if (error) {
                    console.error('Cloudinary Error:', error.message);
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