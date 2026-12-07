require('dotenv').config({path:require('path').join(__dirname,'.env')});
const db=require('./config/db');
const bcrypt=require('bcryptjs');
(async()=>{try{const username=process.env.ADMIN_USERNAME,password=process.env.ADMIN_PASSWORD;if(!username||!password||password.length<12)throw Error('Set ADMIN_USERNAME and ADMIN_PASSWORD (12+ characters) in environment');await db.execute('INSERT INTO admin_users(username,password) VALUES (?,?)',[username,await bcrypt.hash(password,12)]);console.log('Admin created');}catch(e){console.error(e.message);process.exitCode=1;}finally{await db.end();}})();
