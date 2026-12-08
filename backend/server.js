const express = require('express');
const cors = require('cors');
const path = require('path');

// Load environment variables
require('dotenv').config({
    path: path.join(__dirname, '.env'),
    override: false
});

const app = express();

// Allowed frontend URLs
const allowedOrigins = [
    'http://localhost:4200',
    'https://tea-shop-frontend.onrender.com',
    process.env.FRONTEND_URL
].filter(Boolean);

// CORS configuration
app.use(cors({
    origin: allowedOrigins,

    methods: [
        'GET',
        'POST',
        'PUT',
        'DELETE',
        'PATCH',
        'OPTIONS'
    ],

    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ]
}));

app.use(express.json());

// Validate JWT secret
if (!process.env.JWT_SECRET ||
    process.env.JWT_SECRET.startsWith('replace_')) {

    throw new Error('JWT_SECRET is not configured');
}

// Root API
app.get('/', (req, res) => {
    res.json({
        message: 'Tea Shop API is running'
    });
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Tea Shop Backend is running'
    });
});

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products', require('./routes/products'));
app.use('/api/offers', require('./routes/offers'));
app.use('/api/qr', require('./routes/qr'));

// Existing local image support
app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Allowed origins:', allowedOrigins);
});