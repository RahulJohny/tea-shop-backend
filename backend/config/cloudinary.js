const path = require('path');

require('dotenv').config({
    path: path.join(__dirname, '../.env')
});

const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

console.log('===== CLOUDINARY CONFIG =====');

console.log('Cloud Name:', !!cloudinary.config().cloud_name);
console.log('API Key:', !!cloudinary.config().api_key);
console.log('API Secret:', !!cloudinary.config().api_secret);
console.log('Uploader:', typeof cloudinary.uploader);
console.log('Upload Stream:', typeof cloudinary.uploader?.upload_stream);

console.log('=============================');

module.exports = cloudinary;