const router=require('express').Router();
const QRCode=require('qrcode');
const auth=require('../middleware/auth');
router.get('/',auth,async(req,res)=>{res.type('png').send(await QRCode.toBuffer(process.env.FRONTEND_URL||'http://localhost:4200'));});
module.exports=router;
