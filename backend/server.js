
const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const app = express();

app.use(cors({
    origin: [
        'http://localhost:4200',
        'http://192.168.1.10:4200'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// if (!process.env.JWT_SECRET ||
//     process.env.JWT_SECRET.startsWith('replace_')) {
//     throw new Error('Set JWT_SECRET in backend/.env');
// }

app.get('/', (req, res) => {
    res.json({
        message: 'Tea Shop API is running'
    });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products', require('./routes/products'));
app.use('/api/offers', require('./routes/offers'));
app.use('/api/qr', require('./routes/qr'));
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

app.use('/api/offers', require('./routes/offers'));

app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });

app.listen(5000, '0.0.0.0', () => {
    console.log('Server running on port 5000');
});
