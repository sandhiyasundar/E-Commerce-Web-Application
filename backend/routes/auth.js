
const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');

router.post('/login', (req, res) => {
    const {email, password} = req.body;

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        async (err, results) => {
            if (err) return res.status(500).json({message: 'Database error'});

            if (results.length === 0) {
                return res.status(401).json({message: 'User not found'});
            }

            const user = results[0];
            const valid = await bcrypt.compare(password, user.password);

            if (!valid) {
                return res.status(401).json({message: 'Invalid password'});
            }

            res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        }
    );
});

router.post('/register', async (req, res) => {
    const {name, email, password} = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword],
            (err) => {
                if (err) return res.status(400).json({message: 'Registration failed'});
                res.json({message: 'Registration successful'});
            }
        );
    } catch (error) {
        res.status(500).json({message: 'Server error'});
    }
});

module.exports = router;
