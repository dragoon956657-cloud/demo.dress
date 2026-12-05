import {auth,db} from "./firebase.js";
import {createUserWithEmailAndPassword,signInWithEmailAndPassword,updateProfile} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {doc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
const msg=document.querySelector("#message");
const reg=document.querySelector("#register-form"), login=document.querySelector("#login-form");
if(reg) reg.addEventListener("submit",async e=>{e.preventDefault();msg.textContent="Creating account...";try{
 const name=document.querySelector("#name").value.trim(),phone=document.querySelector("#phone").value.trim(),email=document.querySelector("#email").value.trim(),password=document.querySelector("#password").value;
 const cred=await createUserWithEmailAndPassword(auth,email,password);await updateProfile(cred.user,{displayName:name});
 await setDoc(doc(db,"users",cred.user.uid),{name,phone,email,role:"buyer",createdAt:serverTimestamp()});
 location.href="index.html";
}catch(err){msg.textContent=err.message}});
if(login) login.addEventListener("submit",async e=>{e.preventDefault();msg.textContent="Signing in...";try{await signInWithEmailAndPassword(auth,document.querySelector("#email").value.trim(),document.querySelector("#password").value);location.href="index.html"}catch(err){msg.textContent=err.message}});
