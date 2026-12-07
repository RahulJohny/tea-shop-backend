
const db = require('./config/db');

async function testConnection() {
    try {
        const [rows] = await db.query(
            'SELECT DATABASE() AS database_name, NOW() AS server_time'
        );

        console.log('MySQL connected successfully!');
        console.table(rows);

        const [tables] = await db.query('SHOW TABLES');

        console.log('Available Tables:');
        console.table(tables);

    } catch (error) {
        console.error('Database connection failed!');
        console.error(error.message);
    } finally {
        await db.end();
    }
}

testConnection();
