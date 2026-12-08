const cloudinary = require('cloudinary').v2;

require('dotenv').config({
    path: require('path').join(__dirname, '../.env')
});

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary credentials are missing');
}

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
});

console.log('Cloudinary SDK Configuration:', {
    cloudName: !!cloudinary.config().cloud_name,
    apiKey: !!cloudinary.config().api_key,
    apiSecret: !!cloudinary.config().api_secret
});

module.exports = cloudinary;