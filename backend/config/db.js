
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

const host = process.env.DB_HOST?.trim();
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER;
const password = process.env.DB_PASSWORD;
const database = process.env.DB_NAME?.trim();
const ca = process.env.DB_CA?.replace(/\\n/g, '\n').trim();

console.log('========== DATABASE CONFIG ==========');
console.log('DB HOST:', host);
console.log('DB PORT:', port);
console.log('DB USER:', user);
console.log('DB NAME:', database);
console.log('SSL Certificate:', ca ? 'Available' : 'Missing');
console.log('=====================================');

const pool = mysql.createPool({
    host,
    port,
    user,
    password,
    database,

   ssl: {
    ca: process.env.DB_CA.replace(/\\n/g, '\n').trim(),
    rejectUnauthorized: true
},

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,

    connectTimeout: 20000
});

async function testConnection() {
    try {
        const [rows] = await pool.query(
            'SELECT DATABASE() AS db'
        );

        console.log('Database connected:', rows[0].db);

        const [tables] = await pool.query('SHOW TABLES');

        console.log('Available tables:', tables);

    } catch (error) {
        console.error('Database Error Code:', error.code);
        console.error('Database Error Message:', error.message);
    }
}

testConnection();

module.exports = pool;