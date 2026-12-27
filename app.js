const firebaseConfig={
 apiKey:"AIzaSyD1q478zLS8BKOaN6ySTid7QW1es4No92I",
 authDomain:"sassta-bazar.firebaseapp.com",
 projectId:"sassta-bazar",
 storageBucket:"sassta-bazar.firebasestorage.app",
 messagingSenderId:"553784080865",
 appId:"1:553784080865:web:192885a48a80f075cbfaa0"
};

let auth=null, sellerAuth=null, db=null, sellerDb=null;
let googleProvider=null, sellerGoogleProvider=null;
let firebaseReady=false;
let persistenceReady=Promise.resolve();
let sellerPersistenceReady=Promise.resolve();

// In-memory only for phone-password sessions (never saved to localStorage)
let phoneSessionState={ customer:null, seller:null };

try{
 if(typeof firebase!=="undefined"){
  if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
  auth=firebase.app().auth();
  let sellerApp=firebase.apps.find(app=>app.name==="sellerAuth");
  if(!sellerApp)sellerApp=firebase.initializeApp(firebaseConfig,"sellerAuth");
  sellerAuth=sellerApp.auth();
  db=firebase.firestore();
  sellerDb=sellerApp.firestore();

  googleProvider=new firebase.auth.GoogleAuthProvider();
  googleProvider.setCustomParameters({prompt:"select_account"});
  sellerGoogleProvider=new firebase.auth.GoogleAuthProvider();
  sellerGoogleProvider.setCustomParameters({prompt:"select_account"});

  firebaseReady=true;
  // Gmail/Google stays saved (LOCAL); phone password uses non-persistent session auth
  persistenceReady=auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
  sellerPersistenceReady=sellerAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
 }
}catch(e){console.error("Firebase init failed:",e);}

function normalizePhoneDigits(raw){
 const d=String(raw||"").replace(/\D/g,"");
 if(!d)return "";
 if(d.startsWith("92")&&d.length>=12)return d;
 if(d.startsWith("0")&&d.length>=11)return "92"+d.slice(1);
 return "92"+d;
}
function phoneToSyntheticEmail(phoneNorm){
 return "num_"+phoneNorm+"@phone.dailyridebazaar.local";
}
async function sha256Hex(text){
 const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
 return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}

function getEffectiveCustomerUser(){
 if(auth&&auth.currentUser)return auth.currentUser;
 return phoneSessionState.customer;
}
function getEffectiveSellerUser(){
 if(sellerAuth&&sellerAuth.currentUser)return sellerAuth.currentUser;
 return phoneSessionState.seller;
}

function showCustomAlert(msg,cb){
 let m=document.getElementById("appCustomModal");
 if(!m){
  m=document.createElement("div");m.id="appCustomModal";
  m.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:15px";
  m.innerHTML='<div style="background:#fff;border-radius:14px;padding:18px;max-width:340px;width:100%;text-align:center"><p id="appCustomModalText" style="margin:0 0 14px"></p><button type="button" id="appCustomModalBtn" class="green full">OK</button></div>';
  document.body.appendChild(m);
 }
 document.getElementById("appCustomModalText").textContent=msg;
 m.style.display="flex";
 document.getElementById("appCustomModalBtn").onclick=()=>{m.style.display="none";if(cb)cb();};
}
window.alert=msg=>showCustomAlert(msg);

/* 24 FOLDERS WITH REAL HD UNSPLASH PHOTOS */
const categories=[
 {name:"Girl Fabric",image:"https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1080&q=85"},
 {name:"Boy Fabric",image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1080&q=85"},
 {name:"Baby Fabric",image:"https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1080&q=85"},
 {name:"Grocery",image:"https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1080&q=85"},
 {name:"Shoes",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1080&q=85"},
 {name:"Bike",image:"https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1080&q=85"},
 {name:"Car",image:"https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1080&q=85"},
 {name:"Store",image:"https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1080&q=85"},
 {name:"Mart",image:"https://images.unsplash.com/photo-1604719312566-8912e9c8a213?auto=format&fit=crop&w=1080&q=85"},
 {name:"Home Food",image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1080&q=85"},
 {name:"Shop",image:"https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1080&q=85"},
 {name:"Accessories",image:"https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1080&q=85"},
 {name:"Furniture",image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1080&q=85"},
 {name:"Electric Plumber",image:"https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1080&q=85"},
 {name:"Toys Gift Art",image:"https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1080&q=85"},
 {name:"Use Saman",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1080&q=85"},
 {name:"Restaurant",image:"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1080&q=85"},
 {name:"Company",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1080&q=85"},
 {name:"Cosmetic",image:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1080&q=85"},
 {name:"Cow Chicken Meat",image:"https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1080&q=85"},
 {name:"Mobile",image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1080&q=85"},
 {name:"Medicine",image:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1080&q=85"},
 {name:"Bird & Animal",image:"https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1080&q=85"},
 {name:"Fruit, Vegetables & Dry Food",image:"https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1080&q=85"}
];

let activeCategory="", activeSeller=null, currentSellerId=null;
let sellers=[], currentCustomerProfile=null, pendingCustomerAction=null, pendingSellerForMessage=null;
let customerCart=[], selectedProductImage="", selectedProfileImage="", editingProfile=false, editingProductId=null;
let sellerRegistrationPending=false;

function renderCategories(){
 const box=document.getElementById("categories"); box.innerHTML="";
 categories.forEach(c=>{
  const b=document.createElement("button"); b.type="button"; b.className="category";
  b.innerHTML='<div class="catpic"><img loading="lazy" src="'+c.image+'" alt="'+c.name+'"></div><strong>'+c.name+'</strong>';
  b.onclick=()=>showCategory(c.name);
  box.appendChild(b);
 });
 document.getElementById("regCategory").innerHTML=categories.map(c=>'<option value="'+c.name+'">'+c.name+'</option>').join("");
 renderRegistrationCategories();
}
function renderRegistrationCategories(){
 const box=document.getElementById("registrationCategories"); box.innerHTML="";
 categories.forEach(c=>{
  const b=document.createElement("button"); b.type="button"; b.className="registration-option";
  b.textContent=c.name+" Registration";
  b.onclick=()=>{activeCategory=c.name;document.getElementById("regCategory").value=c.name;startCategoryRegistration();};
  box.appendChild(b);
 });
}

/* GMAIL LOGIN (SAVED SESSION) */
async function customerLogin(provider){
 if(provider!=="Google")return;
 const msg=document.getElementById("customerLoginMessage");
 if(!auth||!firebaseReady){msg.textContent="Login unavailable.";return;}
 await persistenceReady;
 const res=await auth.signInWithPopup(googleProvider);
 phoneSessionState.customer=null;
 if(res&&res.user)await routeCustomerUser(res.user);
}

async function demoLogin(provider){
 if(provider!=="Google")return;
 const msg=document.getElementById("loginMessage");
 if(!sellerAuth||!firebaseReady){msg.textContent="Seller login unavailable.";return;}
 await sellerPersistenceReady;
 const res=await sellerAuth.signInWithPopup(sellerGoogleProvider);
 phoneSessionState.seller=null;
 if(res&&res.user)await handleSignedInUser(res.user);
}

/* MOBILE NUMBER + PASSWORD LOGIN (1 NUMBER = 1 ACCOUNT, NO OTP, PASSWORD NOT SAVED) */
async function submitPhoneAuth(event,role){
 event.preventDefault();
 const isSeller=role==="seller";
 const rawPhone=document.getElementById(isSeller?"sellerPhoneInput":"customerPhoneInput").value;
 const pwInput=document.getElementById(isSeller?"sellerPhonePassword":"customerPhonePassword");
 const msgEl=document.getElementById(isSeller?"loginMessage":"customerLoginMessage");
 const rawPassword=pwInput.value;
 pwInput.value=""; // Never keep password in DOM or storage

 const phoneNorm=normalizePhoneDigits(rawPhone);
 if(phoneNorm.length<11){msgEl.textContent="Valid mobile number enter karein.";return;}
 const passwordHash=await sha256Hex(rawPassword);
 const synthEmail=phoneToSyntheticEmail(phoneNorm);
 const targetDb=isSeller?sellerDb:db;
 const targetAuth=isSeller?sellerAuth:auth;
 if(!targetDb||!targetAuth){msgEl.textContent="Database/Auth unavailable.";return;}

 const accountDocRef=targetDb.collection("phoneAccounts").doc(phoneNorm);
 const snap=await accountDocRef.get();

 if(snap.exists){
  const acc=snap.data()||{};
  if(acc.role && acc.role!==role){
   msgEl.textContent="Yeh number doosre account type mein registered hai.";
   return;
  }
  if(acc.passwordHash!==passwordHash){
   msgEl.textContent="Galat password! Login nahi khulega.";
   return;
  }
  try{
   await targetAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
   await targetAuth.signInWithEmailAndPassword(synthEmail,rawPassword);
  }catch(_){}
  const sessionUser={uid:acc.uid||phoneNorm,phoneNumber:"+"+phoneNorm,provider:"phone-password"};
  if(isSeller){phoneSessionState.seller=sessionUser;await handleSignedInUser(sessionUser);}
  else{phoneSessionState.customer=sessionUser;await routeCustomerUser(sessionUser);}
 }else{
  // Register 1 number = 1 account (no OTP)
  let uid=phoneNorm;
  try{
   await targetAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
   const cred=await targetAuth.createUserWithEmailAndPassword(synthEmail,rawPassword);
   if(cred&&cred.user)uid=cred.user.uid;
  }catch(_){}
  await accountDocRef.set({
   uid,role,phone:"+"+phoneNorm,passwordHash,
   createdAt:firebase.firestore.FieldValue.serverTimestamp()
  });
  const sessionUser={uid,phoneNumber:"+"+phoneNorm,provider:"phone-password"};
  if(isSeller){phoneSessionState.seller=sessionUser;await handleSignedInUser(sessionUser);}
  else{phoneSessionState.customer=sessionUser;await routeCustomerUser(sessionUser);}
 }
}

async function routeCustomerUser(user){
 if(!user||!db)return;
 const doc=await db.collection("customers").doc(user.uid).get();
 if(doc.exists){
  currentCustomerProfile=doc.data()||{};
  if(pendingCustomerAction){
   const act=pendingCustomerAction;pendingCustomerAction=null;
   if(act==="cart")openCartModal();
   else if(act==="messenger")openCustomerInbox();
  }
 }else{
  currentCustomerProfile=null;
  document.getElementById("customerRegistrationForm").reset();
  showSection("customerRegistration");
 }
}

document.getElementById("customerRegistrationForm").addEventListener("submit",async function(e){
 e.preventDefault();
 const user=getEffectiveCustomerUser();
 if(!user||!db)return;
 const customerData={
  uid:user.uid,
  fullName:document.getElementById("customerFullName").value.trim(),
  city:document.getElementById("customerCity").value.trim(),
  area:document.getElementById("customerArea").value.trim(),
  houseNumber:document.getElementById("customerHouseNumber").value.trim(),
  updatedAt:firebase.firestore.FieldValue.serverTimestamp()
 };
 await db.collection("customers").doc(user.uid).set(customerData,{merge:true});
 currentCustomerProfile=customerData;
 showSection("home");
 if(pendingCustomerAction==="cart")openCartModal();
 else if(pendingCustomerAction==="messenger")openCustomerInbox();
 pendingCustomerAction=null;
});

async function ensureCustomerReadyForAction(action){
 const user=getEffectiveCustomerUser();
 if(!user){
  pendingCustomerAction=action;
  showSection("customerLogin");
  return false;
 }
 if(!currentCustomerProfile||!currentCustomerProfile.fullName){
  await routeCustomerUser(user);
  return !!(currentCustomerProfile&&currentCustomerProfile.fullName);
 }
 return true;
}

/* Customer logout is intentionally disabled/hidden */
function logoutCustomer(){return;}

/* Shop logout is allowed */
async function logoutSeller(){
 phoneSessionState.seller=null;
 document.getElementById("sellerPhonePassword").value="";
 if(sellerAuth&&sellerAuth.currentUser){
  await sellerAuth.signOut().catch(()=>{});
 }
 currentSellerId=null;
 showSection("home");
}

function showSection(id){
 ["customerLogin","customerRegistration","home","registrationCategory","shopChooser","listing","detail","login","registration","dashboard","productUpload","complaint"]
  .forEach(s=>document.getElementById(s).classList.toggle("hidden",s!==id));
 document.getElementById("headerBack").style.display=id==="home"?"none":"block";
 window.scrollTo(0,0);
}
function goHome(){showSection("home");}
function openSettings(){document.getElementById("settings").style.display="block";}
function closeSettings(){document.getElementById("settings").style.display="none";}
function openRegistrationCategories(){closeSettings();renderRegistrationCategories();showSection("registrationCategory");}
function startCategoryRegistration(){closeSettings();sellerRegistrationPending=true;showSection("login");}
function showCategory(cat){activeCategory=cat;document.getElementById("listTitle").textContent=cat;showSection("listing");}
function setBottomNavActive(k){document.querySelectorAll(".bottom-nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.nav===k));}
function openBottomHelpBox(){closeSettings();showSection("complaint");setBottomNavActive("help");}
function openCartModal(){ensureCustomerReadyForAction("cart").then(ok=>{if(ok)document.getElementById("cartModal").style.display="flex";});}
function closeCartModal(){document.getElementById("cartModal").style.display="none";}
function openCustomerInbox(){ensureCustomerReadyForAction("messenger").then(ok=>{if(ok)document.getElementById("messengerModal").style.display="flex";});}
function closeMessenger(){document.getElementById("messengerModal").style.display="none";}
function closeProfileLightbox(){document.getElementById("profileLightboxModal").style.display="none";}
function closeCommissionToast(){document.getElementById("commissionPopupToast").style.display="none";}
function closeShopWallet(){document.getElementById("shopWalletModal").style.display="none";}
function closeShopOrderList(){document.getElementById("shopOrderListModal").style.display="none";}

async function handleSignedInUser(user){
 if(!user||!sellerDb)return;
 const doc=await sellerDb.collection("sellers").doc(user.uid).get();
 if(doc.exists){currentSellerId=doc.id;showSection("dashboard");}
 else{document.getElementById("regCategory").value=activeCategory||categories[0].name;showSection("registration");}
}

renderCategories();
