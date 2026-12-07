
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Mysql@123',
    database: 'ecommerce_db'
});

db.connect((err) => {
    if (err) {
        console.log('Database Connection Failed:', err.message);
    } else {
        console.log('MySQL Database Connected!');
    }
});

module.exports = db;
