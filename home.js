import {db,auth,money} from "./firebase.js";
import {collection,getDocs,query,where,orderBy} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
const grid=document.querySelector("#product-grid");let products=[];
document.querySelector("#year").textContent=new Date().getFullYear();
function render(list){grid.innerHTML=list.length?list.map(p=>`<article class="product-card"><img src="${p.imageUrl}" alt="${escapeHtml(p.title)}"><div class="product-info"><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.category||"Fashion")}</p><div class="price">${money(p.price)}</div><button class="btn add" data-id="${p.id}">Add to cart</button></div></article>`).join(""):"<p class='muted'>No dresses added yet. New collection coming soon!</p>";grid.querySelectorAll(".add").forEach(b=>b.onclick=()=>add(b.dataset.id))}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function add(id){const p=products.find(x=>x.id===id);let cart=JSON.parse(localStorage.getItem("mahaCart")||"[]");const found=cart.find(x=>x.id===id);if(found)found.qty++;else cart.push({id,title:p.title,price:p.price,imageUrl:p.imageUrl,qty:1});localStorage.setItem("mahaCart",JSON.stringify(cart));alert("Added to cart")}
try{const snap=await getDocs(query(collection(db,"products"),where("active","==",true)));products=snap.docs.map(d=>({id:d.id,...d.data()}));render(products)}catch(e){grid.innerHTML="<p class='muted'>Connect Firebase and publish products to show the collection.</p>";console.error(e)}
document.querySelector("#search").addEventListener("input",e=>render(products.filter(p=>p.title.toLowerCase().includes(e.target.value.toLowerCase()))));
onAuthStateChanged(auth,async u=>{if(u){const a=document.querySelector("nav");a.insertAdjacentHTML("beforeend",'<a href="profile.html">My account</a>');}});
