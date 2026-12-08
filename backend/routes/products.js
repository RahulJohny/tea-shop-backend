const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
// const fs = require('fs');
// const uploadImage = require('../utils/uploadImage');
const uploadImage = require('../utils/uploadImage');
// const upload = require('../middleware/upload'); // REMOVE

const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid image format'));
        }
    }
});

console.log('Multer single type:', typeof upload.single);

const fs = require('fs');

router.get('/category/:categoryId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                p.id,
                p.category_id,
                c.name AS category_name,
                p.name,
                p.description,
                p.price,
                p.image_url,
                p.is_available
            FROM products p
            INNER JOIN categories c
                ON p.category_id = c.id
            WHERE p.category_id = ?
                AND p.is_available = TRUE
                AND c.is_active = TRUE
            ORDER BY p.id ASC
        `, [req.params.categoryId]);

        res.json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch products'
        });
    }
});

router.put(
    '/:id/image',
    auth,
    upload.single('image'),
    async (req, res) => {
        try {
            const productId = req.params.id;

            if (!req.file || !req.file.buffer) {
                return res.status(400).json({
                    message: 'Please select an image'
                });
            }

            const [products] = await db.query(
                'SELECT id FROM products WHERE id = ?',
                [productId]
            );

            if (!products.length) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            const result = await uploadImage(
                req.file.buffer,
                'tea-shop/products'
            );

            const imageUrl = result.secure_url;

            if (!imageUrl) {
                throw new Error('Cloudinary URL missing');
            }

            await db.query(
                `UPDATE products
                 SET image_url = ?
                 WHERE id = ?`,
                [imageUrl, productId]
            );

            return res.json({
                message: 'Image uploaded successfully',
                product_id: Number(productId),
                image_url: imageUrl
            });

        } catch (error) {

            console.error('Cloudinary Upload Error:', {
                message: error.message,
                code: error.http_code || error.code,
                name: error.name
            });

            return res.status(500).json({
                message: 'Image upload failed'
            });
        }
    }
);
router.get('/admin', auth, async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, c.name AS category_name
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            ORDER BY p.id ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Admin Product Error:', error);

        res.status(500).json({
            message: 'Unable to fetch products'
        });
    }
});
router.put('/:id/name', auth, async (req, res) => {

    try {

        const { id } = req.params;
        const { name, price } = req.body;

        // Validate product name

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 150
        ) {
            return res.status(400).json({
                message: 'Enter a valid product name'
            });
        }

        // Validate product price

        const amount = Number(price);

        if (
            price === null ||
            price === undefined ||
            price === '' ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            amount > 99999999.99
        ) {
            return res.status(400).json({
                message: 'Enter a valid product price'
            });
        }

        // Update name and price

        const [result] = await db.query(
            `UPDATE products
             SET name = ?, price = ?
             WHERE id = ?`,
            [name.trim(), amount.toFixed(2), id]
        );

        if (result.affectedRows === 0) {

            return res.status(404).json({
                message: 'Product not found'
            });

        }

        res.json({
            message: 'Product updated successfully',
            id: Number(id),
            name: name.trim(),
            price: amount.toFixed(2)
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: 'Unable to update product'
        });

    }

});
router.put('/:id/status', auth, async (req, res) => {

    try {

        const { id } = req.params;
        const { is_available } = req.body;

        if (![0, 1, true, false].includes(is_available)) {
            return res.status(400).json({
                message: 'Invalid product status'
            });
        }

        const status = Number(is_available);

        const [result] = await db.query(
            `UPDATE products
             SET is_available = ?
             WHERE id = ?`,
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.json({
            message: status === 1
                ? 'Product activated successfully'
                : 'Product deactivated successfully',

            id: Number(id),
            is_available: status
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: 'Unable to update product status'
        });

    }

});

router.get('/', async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT p.*, c.name AS category_name
            FROM products p
            INNER JOIN categories c
                ON p.category_id = c.id
            WHERE p.is_available = 1
                AND c.is_active = 1
            ORDER BY p.id ASC
        `);

        res.json(products);

    } catch (error) {
        console.error('Product Error:', error.code, error.message);

        res.status(500).json({
            message: 'Unable to fetch products'
        });
    }
});

function valid(b) { return Number.isInteger(Number(b.category_id)) && Number(b.category_id) > 0 && typeof b.name === 'string' && b.name.trim().length > 0 && b.price != null && Number.isFinite(Number(b.price)) && Number(b.price) >= 0; }
router.post('/', auth, async (req, res) => {

    try {

        const {
            category_id,
            name,
            description,
            price,
            is_available
        } = req.body;

        const categoryId = Number(category_id);
        const amount = Number(price);

        // Validate category

        if (!Number.isInteger(categoryId) || categoryId <= 0) {

            return res.status(400).json({
                message: 'Please select a valid category'
            });

        }

        // Validate product name

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 150
        ) {

            return res.status(400).json({
                message: 'Please enter a valid product name'
            });

        }

        // Validate price

        if (
            price === null ||
            price === '' ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            amount > 99999999.99
        ) {

            return res.status(400).json({
                message: 'Please enter a valid price'
            });

        }

        if (![0, 1, true, false].includes(is_available)) {

            return res.status(400).json({
                message: 'Invalid product status'
            });

        }

        // Check category exists

        const [categories] = await db.query(
            `SELECT id, name FROM categories
             WHERE id = ? AND is_active = 1`,
            [categoryId]
        );

        if (categories.length === 0) {

            return res.status(404).json({
                message: 'Category not found'
            });

        }

        // Insert product

        const [result] = await db.query(
            `INSERT INTO products
            (
                category_id,
                name,
                description,
                price,
                image_url,
                is_available
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                categoryId,
                name.trim(),
                description || '',
                amount.toFixed(2),
                null,
                Number(is_available)
            ]
        );

        // Return newly created product

        res.status(201).json({

            message: 'Product added successfully',

            product: {
                id: result.insertId,
                category_id: categoryId,
                category_name: categories[0].name,
                name: name.trim(),
                description: description || '',
                price: amount.toFixed(2),
                image_url: null,
                is_available: Number(is_available)
            }

        });

    } catch (error) {

        console.error('Add Product Error:', error);

        res.status(500).json({
            message: 'Unable to add product'
        });

    }

});
router.put('/:id', auth, async (req, res) => { const b = req.body; if (!valid(b)) return res.status(400).json({ message: 'Invalid input' }); const [r] = await db.execute('UPDATE products SET category_id=?,name=?,description=?,price=?,image_url=?,is_available=? WHERE id=?', [b.category_id, b.name, b.description ?? null, b.price, b.image_url ?? null, b.is_available ?? true, req.params.id]); res.json({ updated: r.affectedRows }); });
router.delete('/:id', auth, async (req, res) => { const [r] = await db.execute('DELETE FROM products WHERE id=?', [req.params.id]); res.json({ deleted: r.affectedRows }); });
module.exports = router;
