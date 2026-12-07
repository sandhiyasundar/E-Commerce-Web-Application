
const express = require('express');
const router = express.Router();
const db = require('../db');

function checkAdmin(req, res, next) {
    const userId = req.body.user_id || req.query.user_id;

    db.query(
        'SELECT role FROM users WHERE id = ?',
        [userId],
        (err, results) => {
            if (err) return res.status(500).json({message: 'Database error'});
            if (!results.length || results[0].role !== 'admin') {
                return res.status(403).json({message: 'Admin access required'});
            }
            next();
        }
    );
}

router.post('/', checkAdmin, (req, res) => {
    const {name, description, price, image} = req.body;

    db.query(
        'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)',
        [name, description, price, image],
        (err, result) => {
            if (err) return res.status(500).json({message: 'Product add failed'});
            res.json({message: 'Product added successfully!', id: result.insertId});
        }
    );
});

router.delete('/:id', checkAdmin, (req, res) => {
    db.query(
        'DELETE FROM products WHERE id = ?',
        [req.params.id],
        (err) => {
            if (err) return res.status(500).json({message: 'Delete failed'});
            res.json({message: 'Product deleted successfully!'});
        }
    );
});

module.exports = router;
