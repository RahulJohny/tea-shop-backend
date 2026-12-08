
// const express = require('express');
// const router = express.Router();
// const db = require('../config/db');
// const auth = require('../middleware/auth');

// // GET ALL ACTIVE CATEGORIES - CUSTOMER
// router.get('/', async (req, res) => {
//     try {
//         const [rows] = await db.query(`
//             SELECT id, name, is_active
//             FROM categories
//             WHERE is_active = 1
//             ORDER BY id ASC
//         `);

//         res.json(rows);

//     } catch (error) {
//         console.error('Category Error:', error.message);

//         res.status(500).json({
//             message: 'Failed to fetch categories'
//         });
//     }
// });

// // GET ALL CATEGORIES - ADMIN
// router.get('/admin', auth, async (req, res) => {
//     try {
//         const [rows] = await db.query(`
//             SELECT *
//             FROM categories
//             ORDER BY id ASC
//         `);

//         res.json(rows);

//     } catch (error) {
//         res.status(500).json({
//             message: 'Failed to fetch categories'
//         });
//     }
// });

// // GET CATEGORY BY ID
// router.get('/', async (req, res) => {

//     try {

//         const [categories] = await db.query(`
//             SELECT *
//             FROM categories
//             WHERE is_active = 1
//             ORDER BY id ASC
//         `);

//         res.json(categories);

//     } catch (error) {

//         console.error(error);

//         res.status(500).json({
//             message: 'Unable to fetch categories'
//         });

//     }

// });

// // ADD CATEGORY
// router.post('/', auth, async (req, res) => {

//     try {

//         const { name } = req.body;

//         // Validate category name

//         if (
//             typeof name !== 'string' ||
//             !name.trim() ||
//             name.trim().length > 100
//         ) {
//             return res.status(400).json({
//                 message: 'Enter a valid category name'
//             });
//         }

//         // Check duplicate category

//         const [existing] = await db.query(
//             `SELECT id FROM categories
//              WHERE LOWER(name) = LOWER(?)`,
//             [name.trim()]
//         );

//         if (existing.length > 0) {

//             return res.status(409).json({
//                 message: 'Category already exists'
//             });

//         }

//         // Insert category

//         const [result] = await db.query(
//             `INSERT INTO categories
//              (name, is_active)
//              VALUES (?, 1)`,
//             [name.trim()]
//         );

//         res.status(201).json({

//             message: 'Category added successfully',

//             category: {
//                 id: result.insertId,
//                 name: name.trim(),
//                 is_active: 1
//             }

//         });

//     } catch (error) {

//         console.error('Category Error:', error);

//         if (error.code === 'ER_DUP_ENTRY') {

//             return res.status(409).json({
//                 message: 'Category already exists'
//             });

//         }

//         res.status(500).json({
//             message: 'Unable to add category'
//         });

//     }

// });

// // UPDATE CATEGORY
// router.put('/:id/status', auth, async (req, res) => {

//     try {

//         const { id } = req.params;
//         const { is_active } = req.body;

//         if (![0, 1, true, false].includes(is_active)) {

//             return res.status(400).json({
//                 message: 'Invalid category status'
//             });

//         }

//         const [result] = await db.query(
//             `UPDATE categories
//              SET is_active = ?
//              WHERE id = ?`,
//             [Number(is_active), id]
//         );

//         if (result.affectedRows === 0) {

//             return res.status(404).json({
//                 message: 'Category not found'
//             });

//         }

//         res.json({
//             message: Number(is_active) === 0
//                 ? 'Category removed successfully'
//                 : 'Category activated successfully',

//             id: Number(id),
//             is_active: Number(is_active)
//         });

//     } catch (error) {

//         console.error('Category Status Error:', error);

//         res.status(500).json({
//             message: 'Unable to update category'
//         });

//     }

// });

// // DELETE CATEGORY - SOFT DELETE
// router.delete('/:id', auth, async (req, res) => {
//     try {
//         const [result] = await db.query(
//             `UPDATE categories
//              SET is_active = FALSE
//              WHERE id = ?`,
//             [req.params.id]
//         );

//         if (result.affectedRows === 0) {
//             return res.status(404).json({
//                 message: 'Category not found'
//             });
//         }

//         res.json({
//             message: 'Category deactivated successfully'
//         });

//     } catch (error) {
//         res.status(500).json({
//             message: 'Failed to delete category'
//         });
//     }
// });


// module.exports = router;


const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET ACTIVE CATEGORIES - CUSTOMER
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, name, is_active
            FROM categories
            WHERE is_active = 1
            ORDER BY id ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Category Error:', error.code, error.message);

        res.status(500).json({
            message: 'Failed to fetch categories'
        });
    }
});

// GET ALL CATEGORIES - ADMIN
router.get('/admin', auth, async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT *
            FROM categories
            ORDER BY id ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Admin Category Error:', error);

        res.status(500).json({
            message: 'Failed to fetch categories'
        });
    }
});

// ADD CATEGORY
router.post('/', auth, async (req, res) => {
    try {
        const { name } = req.body;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                message: 'Enter a valid category name'
            });
        }

        const [existing] = await db.query(`
            SELECT id FROM categories
            WHERE LOWER(name) = LOWER(?)
        `, [name.trim()]);

        if (existing.length > 0) {
            return res.status(409).json({
                message: 'Category already exists'
            });
        }

        const [result] = await db.query(`
            INSERT INTO categories (name, is_active)
            VALUES (?, 1)
        `, [name.trim()]);

        res.status(201).json({
            message: 'Category added successfully',
            category: {
                id: result.insertId,
                name: name.trim(),
                is_active: 1
            }
        });

    } catch (error) {
        console.error('Add Category Error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Category already exists'
            });
        }

        res.status(500).json({
            message: 'Unable to add category'
        });
    }
});

// UPDATE CATEGORY STATUS
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { is_active } = req.body;

        if (![0, 1, true, false].includes(is_active)) {
            return res.status(400).json({
                message: 'Invalid category status'
            });
        }

        const status = Number(is_active);

        const [result] = await db.query(`
            UPDATE categories
            SET is_active = ?
            WHERE id = ?
        `, [status, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }

        res.json({
            message: status === 1
                ? 'Category activated successfully'
                : 'Category removed successfully',
            id: Number(id),
            is_active: status
        });

    } catch (error) {
        console.error('Category Status Error:', error);

        res.status(500).json({
            message: 'Unable to update category'
        });
    }
});

// SOFT DELETE CATEGORY
router.delete('/:id', auth, async (req, res) => {
    try {
        const [result] = await db.query(`
            UPDATE categories
            SET is_active = 0
            WHERE id = ?
        `, [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }

        res.json({
            message: 'Category deactivated successfully'
        });

    } catch (error) {
        console.error('Delete Category Error:', error);

        res.status(500).json({
            message: 'Failed to delete category'
        });
    }
});

module.exports = router;