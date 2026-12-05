import {auth,db} from "./firebase.js";
import {onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {doc,getDoc,collection,getDocs,query,where,orderBy} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
const el=id=>document.getElementById(id);
onAuthStateChanged(auth,async u=>{if(!u){location.href="login.html";return}const s=await getDoc(doc(db,"users",u.uid));const p=s.data()||{};el("profile-name").textContent=p.name||u.displayName||"";el("profile-email").textContent=u.email||"";el("profile-phone").textContent=p.phone||"";if(p.role==="admin")document.querySelector("nav").insertAdjacentHTML("beforeend",'<a href="admin.html">Admin</a>');const os=await getDocs(query(collection(db,"orders"),where("buyerId","==",u.uid)));el("orders").innerHTML=os.empty?"<p>No orders yet.</p>":os.docs.map(d=>{const x=d.data();return `<div class="order-card"><b>Order ${d.id.slice(0,8)}</b><p>${x.status} · ₹${x.amount}</p></div>`}).join("")});
el("logout").onclick=async()=>{await signOut(auth);location.href="index.html"};
