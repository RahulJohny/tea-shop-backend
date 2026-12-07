const router = require('express').Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
router.post('/login',async(req,res)=>{
 const {username,password}=req.body;
 if(typeof username!=='string'||typeof password!=='string') return res.status(400).json({message:'Username and password required'});
 const [rows]=await db.execute('SELECT * FROM admin_users WHERE username=?',[username]);
 if(!rows.length || !await bcrypt.compare(password,rows[0].password)) return res.status(401).json({message:'Invalid credentials'});
 res.json({token:jwt.sign({id:rows[0].id},process.env.JWT_SECRET,{expiresIn:'8h'})});
});
router.post('/register', async (req, res) => {

    try {

        const { username, password } = req.body;

        // Validate username and password

        if (
            typeof username !== 'string' ||
            !username.trim() ||
            username.trim().length > 100 ||
            typeof password !== 'string' ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Enter valid username and password'
            });
        }

        // Check existing username

        const [existingUser] = await db.query(
            'SELECT id FROM admin_users WHERE username = ?',
            [username.trim()]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: 'Username already exists'
            });
        }

        // Hash password

        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert admin

        const [result] = await db.query(
            `INSERT INTO admin_users (username, password)
             VALUES (?, ?)`,
            [username.trim(), hashedPassword]
        );

        return res.status(201).json({
            message: 'Admin registered successfully',
            adminId: result.insertId,
            username: username.trim()
        });

    } catch (error) {

        console.error('Register Error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Username already exists'
            });
        }

        return res.status(500).json({
            message: 'Registration failed'
        });

    }

});
module.exports=router;
