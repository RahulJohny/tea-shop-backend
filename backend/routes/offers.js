
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const upload = require('../middleware/upload');
const fs = require('fs');

// ========================================
// Common Function - Fetch Offers
// ========================================

async function fetchOffers(customerOnly = false) {

   const condition = customerOnly
    ? `
        WHERE o.is_active = 1

        AND o.start_date <= DATE_ADD(
            DATE(UTC_TIMESTAMP() + INTERVAL 330 MINUTE),
            INTERVAL 1 DAY
        )

        AND o.end_date >= DATE_SUB(
            DATE(UTC_TIMESTAMP() + INTERVAL 330 MINUTE),
            INTERVAL 1 DAY
        )

        AND NOT EXISTS (
            SELECT 1
            FROM offer_products op
            JOIN products p ON p.id = op.product_id
            WHERE op.offer_id = o.id
              AND p.is_available = 0
        )
    `
    : '';

    const [offers] = await db.query(`
        SELECT
            o.*,
            DATE_FORMAT(o.start_date, '%Y-%m-%d')
                AS start_date,
            DATE_FORMAT(o.end_date, '%Y-%m-%d')
                AS end_date
        FROM daily_offers o
        ${condition}
        ORDER BY o.start_date DESC, o.id DESC
    `);

    if (!offers.length) {
        return [];
    }

    const offerIds = offers.map(item => item.id);

    const placeholders = offerIds
        .map(() => '?')
        .join(',');

    const [products] = await db.query(`
        SELECT
            op.offer_id,
            op.product_id,
            op.quantity,
            p.name,
            p.price,
            p.image_url,
            p.is_available
        FROM offer_products op
        JOIN products p
            ON p.id = op.product_id
        WHERE op.offer_id IN (${placeholders})
        ORDER BY op.product_id
    `, offerIds);

    return offers.map(offer => {

        const selectedProducts = products.filter(
            product =>
                Number(product.offer_id) === Number(offer.id)
        );

        // Original Price

        const originalPrice = selectedProducts.reduce(
            (total, product) => {

                return total +
                    Number(product.price) *
                    Number(product.quantity);

            },
            0
        );

        // Discount Amount

        const discountAmount = Number(
            (
                originalPrice *
                Number(offer.discount_percentage) / 100
            ).toFixed(2)
        );

        // Final Offer Price

        const offerPrice = Number(
            (originalPrice - discountAmount).toFixed(2)
        );

        return {

            ...offer,

            products: selectedProducts,

            product_name: selectedProducts
                .map(product => product.name)
                .join(' + '),

            original_price: Number(
                originalPrice.toFixed(2)
            ),

            discount_amount: discountAmount,

            offer_price: offerPrice,

            display_image:
                offer.image_url ||
                selectedProducts.find(
                    product => product.image_url
                )?.image_url ||
                null

        };

    }).filter(offer =>
        !customerOnly || offer.products.length > 0
    );

}


// ========================================
// Customer - Today's Active Offers
// ========================================

router.get('/', async (req, res) => {

    try {

        const offers = await fetchOffers(true);

        res.json(offers);

    } catch (error) {

        console.error('Customer Offers Error:', error);

        res.status(500).json({
            message: 'Unable to fetch offers'
        });

    }

});


// ========================================
// Admin - Get All Offers
// Local development without authentication
// ========================================

router.get('/admin', async (req, res) => {

    try {

        const offers = await fetchOffers(false);

        res.json(offers);

    } catch (error) {

        console.error('Admin Offers Error:', error);

        res.status(500).json({
            message: 'Unable to fetch offers'
        });

    }

});


// ========================================
// Date Validation
// ========================================

function isValidDate(value) {

    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value + 'T00:00:00Z');

    return (
        !isNaN(date.getTime()) &&
        date.toISOString().substring(0, 10) === value
    );

}


// ========================================
// Common Offer Validation
// ========================================

function validateOffer(data, products) {

    const discount = Number(data.discount_percentage);

    if (
        !['SINGLE', 'COMBO'].includes(data.offer_type) ||

        typeof data.offer_name !== 'string' ||

        !data.offer_name.trim() ||

        data.offer_name.trim().length > 150 ||

        String(data.offer_description || '').length > 255 ||

        !Number.isFinite(discount) ||

        discount < 0.01 ||

        discount > 100 ||

        !isValidDate(data.start_date) ||

        !isValidDate(data.end_date) ||

        data.start_date > data.end_date ||

        !Array.isArray(products)
    ) {

        return false;

    }

    // Single Product Validation

    if (
        data.offer_type === 'SINGLE' &&
        products.length !== 1
    ) {
        return false;
    }

    // Combo Offer Validation

    if (
        data.offer_type === 'COMBO' &&
        products.length < 2
    ) {
        return false;
    }

    // Product ID and Quantity Validation

    const validProducts = products.every(product => {

        return (

            product &&

            Number.isInteger(Number(product.product_id)) &&

            Number(product.product_id) > 0 &&

            Number.isInteger(Number(product.quantity)) &&

            Number(product.quantity) > 0 &&

            Number(product.quantity) <= 2147483647

        );

    });

    if (!validProducts) {
        return false;
    }

    // Prevent Duplicate Products

    const productIds = products.map(
        product => Number(product.product_id)
    );

    if (new Set(productIds).size !== productIds.length) {
        return false;
    }

    return true;

}


// ========================================
// Common Function - Add / Update Offer
// ========================================

async function saveOffer(req, res, isEdit = false) {

    let connection;
    let committed = false;

    try {

        const data = req.body;

        let products;

        // Parse Multiple Products

        try {

            products = JSON.parse(data.products || '[]');

        } catch (error) {

            return res.status(400).json({
                message: 'Invalid products data'
            });

        }

        // Validate Offer

        if (!validateOffer(data, products)) {

            return res.status(400).json({
                message: 'Invalid offer details'
            });

        }

        // Database Transaction

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Check Product IDs

        const productIds = products.map(
            product => Number(product.product_id)
        );

        const placeholders = productIds
            .map(() => '?')
            .join(',');

        const [existingProducts] = await connection.query(`
            SELECT id
            FROM products
            WHERE id IN (${placeholders})
        `, productIds);

        if (existingProducts.length !== productIds.length) {

            await connection.rollback();

            return res.status(400).json({
                message: 'One or more products not found'
            });

        }

        // Offer Image

        const imageUrl = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        // Single Product ID
        // Combo Offer product_id will be NULL

        const productId = data.offer_type === 'SINGLE'
            ? Number(products[0].product_id)
            : null;

        const values = [

            productId,

            data.offer_type,

            data.offer_name.trim(),

            data.offer_description || '',

            Number(data.discount_percentage),

            data.start_date,

            data.end_date,

            imageUrl,

            data.is_active === 'false' ||
            data.is_active === '0' ? 0 : 1

        ];

        let offerId;

        // ====================================
        // Update Existing Offer
        // ====================================

        if (isEdit) {

            offerId = Number(req.params.id);

            const [existing] = await connection.query(`
                SELECT id
                FROM daily_offers
                WHERE id = ?
                FOR UPDATE
            `, [offerId]);

            if (!existing.length) {

                await connection.rollback();

                return res.status(404).json({
                    message: 'Offer not found'
                });

            }

            await connection.query(`
                UPDATE daily_offers
                SET
                    product_id = ?,
                    offer_type = ?,
                    offer_name = ?,
                    offer_description = ?,
                    discount_percentage = ?,
                    start_date = ?,
                    end_date = ?,
                    image_url = COALESCE(?, image_url),
                    is_active = ?
                WHERE id = ?
            `, [
                ...values,
                offerId
            ]);

            // Remove Old Selected Products

            await connection.query(`
                DELETE FROM offer_products
                WHERE offer_id = ?
            `, [offerId]);

        } else {

            // ====================================
            // Create New Offer
            // ====================================

            const [result] = await connection.query(`
                INSERT INTO daily_offers (
                    product_id,
                    offer_type,
                    offer_name,
                    offer_description,
                    discount_percentage,
                    start_date,
                    end_date,
                    image_url,
                    is_active
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, values);

            offerId = result.insertId;

        }

        // ====================================
        // Insert Selected Products
        // ====================================

        const productValues = products.map(product => [

            offerId,

            Number(product.product_id),

            Number(product.quantity)

        ]);

        await connection.query(`
            INSERT INTO offer_products (
                offer_id,
                product_id,
                quantity
            )
            VALUES ?
        `, [productValues]);

        // Save Transaction

        await connection.commit();

        committed = true;

        return res.status(isEdit ? 200 : 201).json({

            message: isEdit
                ? 'Offer updated successfully'
                : 'Offer created successfully',

            id: offerId

        });

    } catch (error) {

        if (connection && !committed) {

            await connection.rollback()
                .catch(console.error);

        }

        console.error('Save Offer Error:', error);

        return res.status(500).json({

            message: isEdit
                ? 'Unable to update offer'
                : 'Unable to create offer'

        });

    } finally {

        if (connection) {
            connection.release();
        }

        // Delete uploaded image if saving failed

        if (!committed && req.file) {

            fs.unlink(req.file.path, () => {});

        }

    }

}


// ========================================
// Add Single / Combo Offer
// ========================================

router.post(
    '/',
    upload.single('image'),
    (req, res) => saveOffer(req, res, false)
);


// ========================================
// Update Single / Combo Offer
// ========================================

router.put(
    '/:id',
    upload.single('image'),
    (req, res) => saveOffer(req, res, true)
);


// ========================================
// Delete Offer
// ========================================

router.delete('/:id', async (req, res) => {

    try {

        const [result] = await db.query(`
            DELETE FROM daily_offers
            WHERE id = ?
        `, [req.params.id]);

        if (!result.affectedRows) {

            return res.status(404).json({
                message: 'Offer not found'
            });

        }

        res.json({
            message: 'Offer deleted successfully'
        });

    } catch (error) {

        console.error('Delete Offer Error:', error);

        res.status(500).json({
            message: 'Unable to delete offer'
        });

    }

});


module.exports = router;
