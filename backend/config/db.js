
// const mysql = require('mysql2/promise');
// const path = require('path');

// require('dotenv').config({
//     path: path.join(__dirname, '../.env'),
//     override: true
// });

// const pool = mysql.createPool({
//     host: process.env.DB_HOST,
//     port: Number(process.env.DB_PORT || 3306),
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME,

//     ssl: {
//         rejectUnauthorized: false
//     },

//     waitForConnections: true,
//     connectionLimit: 10,
//     queueLimit: 0
// });

// console.log('Database Host:', process.env.DB_HOST);
// console.log('Database User:', process.env.DB_USER);
// console.log('Database Name:', process.env.DB_NAME);

// module.exports = pool;

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: process.env.DB_CA ? {
        ca: process.env.DB_CA.replace(/\\n/g, '\n'),
        rejectUnauthorized: true
    } : undefined,

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
});

// Test database connection
pool.query('SELECT DATABASE() AS db')
    .then(([rows]) => {
        console.log('Database connected:', rows[0].db);
    })
    .catch(error => {
        console.error(
            'Database connection failed:',
            error.code,
            error.message
        );
    });

module.exports = pool;