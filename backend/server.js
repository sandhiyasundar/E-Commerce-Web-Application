
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({path: path.join(__dirname, '.env')});

const db = require('./db');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.get('/api', (req, res) => {
    res.send('E-Commerce API is Running!');
});

app.get('/api/products', (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.use('/api', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/manage/products', require('./routes/products'));

app.listen(process.env.PORT || 5000, () => {
    console.log('Server running on port 5000');
});
