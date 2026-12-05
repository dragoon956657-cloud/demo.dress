const {onRequest}=require("firebase-functions/v2/https");
const {defineSecret}=require("firebase-functions/params");
const admin=require("firebase-admin");
const Razorpay=require("razorpay");
const crypto=require("crypto");
admin.initializeApp();
const db=admin.firestore();
const RAZORPAY_KEY_ID=defineSecret("RAZORPAY_KEY_ID");
const RAZORPAY_KEY_SECRET=defineSecret("RAZORPAY_KEY_SECRET");
function cors(req,res){res.set("Access-Control-Allow-Origin",process.env.ALLOWED_ORIGIN||"https://YOUR-VERCEL-DOMAIN.vercel.app");res.set("Access-Control-Allow-Headers","Content-Type, Authorization");res.set("Access-Control-Allow-Methods","POST, OPTIONS");if(req.method==="OPTIONS"){res.status(204).send("");return true}return false}
async function userFrom(req){const h=req.headers.authorization||"";if(!h.startsWith("Bearer "))throw new Error("Sign in required");return admin.auth().verifyIdToken(h.slice(7))}
exports.createOrder=onRequest({secrets:[RAZORPAY_KEY_ID,RAZORPAY_KEY_SECRET],region:"asia-south1"},async(req,res)=>{if(cors(req,res))return;if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});try{
 const user=await userFrom(req);const {items,shipping}=req.body||{};if(!Array.isArray(items)||!items.length||items.length>20)throw new Error("Invalid cart");if(!shipping||!shipping.name||!shipping.phone||!shipping.address||!shipping.city||!/^[0-9]{6}$/.test(shipping.pincode))throw new Error("Complete delivery details");
 let amount=0,verifiedItems=[];for(const item of items){const snap=await db.doc(`products/${item.productId}`).get();if(!snap.exists||snap.data().active!==true)throw new Error("A product is unavailable");const qty=Math.max(1,Math.min(10,Number(item.quantity)||1));const p=snap.data();amount+=Math.round(Number(p.price))*qty;verifiedItems.push({productId:item.productId,title:p.title,price:Number(p.price),quantity:qty})}
 if(amount<1||amount>500000)throw new Error("Order amount is outside the allowed range");
 const rp=new Razorpay({key_id:RAZORPAY_KEY_ID.value(),key_secret:RAZORPAY_KEY_SECRET.value()});
 const order=await rp.orders.create({amount:amount*100,currency:"INR",receipt:"ms_"+Date.now()});
 const ref=await db.collection("orders").add({buyerId:user.uid,items:verifiedItems,shipping,amount,status:"Payment pending",razorpayOrderId:order.id,createdAt:admin.firestore.FieldValue.serverTimestamp()});
 res.json({keyId:RAZORPAY_KEY_ID.value(),amount:order.amount,razorpayOrderId:order.id,orderDocId:ref.id});
 }catch(e){res.status(400).json({error:e.message})}});
exports.verifyPayment=onRequest({secrets:[RAZORPAY_KEY_SECRET],region:"asia-south1"},async(req,res)=>{if(cors(req,res))return;if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});try{
 const user=await userFrom(req);const {razorpay_order_id,razorpay_payment_id,razorpay_signature,orderDocId}=req.body||{};const ref=db.doc(`orders/${orderDocId}`),snap=await ref.get();if(!snap.exists||snap.data().buyerId!==user.uid||snap.data().razorpayOrderId!==razorpay_order_id)throw new Error("Order not found");
 const expected=crypto.createHmac("sha256",RAZORPAY_KEY_SECRET.value()).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
 if(!crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(String(razorpay_signature||""))))throw new Error("Payment signature invalid");
 await ref.update({status:"Paid",razorpayPaymentId:razorpay_payment_id,paidAt:admin.firestore.FieldValue.serverTimestamp()});res.json({ok:true});
 }catch(e){res.status(400).json({error:e.message})}});
