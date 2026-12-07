
const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
    const {user_id, items} = req.body;

    if (!user_id || !items || items.length === 0) {
        return res.status(400).json({message: 'Invalid order'});
    }

    const ids = items.map(item => item.product_id);

    db.query(
        'SELECT id, price FROM products WHERE id IN (?)',
        [ids],
        (err, products) => {
            if (err) return res.status(500).json({message: 'Database error'});

            if (products.length !== ids.length) {
                return res.status(400).json({message: 'Invalid products'});
            }

            const total = items.reduce((sum, item) => {
                const product = products.find(p => p.id === item.product_id);
                return sum + Number(product.price) * Number(item.quantity);
            }, 0);

            db.beginTransaction(err => {
                if (err) return res.status(500).json({message: 'Transaction failed'});

                db.query(
                    'INSERT INTO orders (user_id, total) VALUES (?, ?)',
                    [user_id, total],
                    (err, result) => {
                        if (err) {
                            return db.rollback(() => res.status(500).json({message: 'Order failed'}));
                        }

                        const orderId = result.insertId;
                        const values = items.map(item => {
                            const product = products.find(p => p.id === item.product_id);
                            return [orderId, item.product_id, item.quantity, product.price];
                        });

                        db.query(
                            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
                            [values],
                            err => {
                                if (err) {
                                    return db.rollback(() => res.status(500).json({message: 'Order items failed'}));
                                }

                                db.commit(err => {
                                    if (err) return db.rollback(() => res.status(500).json({message: 'Checkout failed'}));
                                    res.json({message: 'Order placed successfully!', orderId});
                                });
                            }
                        );
                    }
                );
            });
        }
    );
});

orders.forEach(order => {
    container.innerHTML += `
        <div class="product">
            <h3>Order #${order.order_id}</h3>
            <p>Product: ${order.product_name}</p>
            <p>Quantity: ${order.quantity}</p>
            <p>Price: ₹${order.price}</p>
            <p>Date: ${order.order_date}</p>
        </div>
    `;
});

module.exports = router;
