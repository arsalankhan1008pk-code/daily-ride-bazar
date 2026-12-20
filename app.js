const firebaseConfig={
 apiKey:"AIzaSyD1q478zLS8BKOaN6ySTid7QW1es4No92I",
 authDomain:"sassta-bazar.firebaseapp.com",
 projectId:"sassta-bazar",
 storageBucket:"sassta-bazar.firebasestorage.app",
 messagingSenderId:"553784080865",
 appId:"1:553784080865:web:192885a48a80f075cbfaa0"
};

let auth=null;
let sellerAuth=null;
let db=null;
let sellerDb=null;
let googleProvider=null;
let facebookProvider=null;
let sellerGoogleProvider=null;
let sellerFacebookProvider=null;
let firebaseReady=false;
let persistenceReady=Promise.resolve();
let sellerPersistenceReady=Promise.resolve();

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
  facebookProvider=new firebase.auth.FacebookAuthProvider();
  facebookProvider.addScope("email");

  sellerGoogleProvider=new firebase.auth.GoogleAuthProvider();
  sellerGoogleProvider.setCustomParameters({prompt:"select_account"});
  sellerFacebookProvider=new firebase.auth.FacebookAuthProvider();
  sellerFacebookProvider.addScope("email");

  firebaseReady=true;
  persistenceReady=auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error=>console.error("Unable to set customer login persistence:",error));
  sellerPersistenceReady=sellerAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error=>console.error("Unable to set seller login persistence:",error));
 }
}catch(firebaseError){
 console.error("Firebase initialization failed:",firebaseError);
 auth=null;sellerAuth=null;db=null;sellerDb=null;firebaseReady=false;
}

/* CUSTOM POPUP ALERT, PROMPT & CONFIRM (NO BROWSER/DOMAIN POPUP) */
function showCustomAlert(msg, callback){
  let modal = document.getElementById("appCustomModal");
  if(!modal){
    modal = document.createElement("div");
    modal.id = "appCustomModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:15px;";
    modal.innerHTML = '<div style="background:#fff;border-radius:14px;padding:20px;max-width:340px;width:100%;text-align:center;box-shadow:0 8px 25px rgba(0,0,0,0.2);"><p id="appCustomModalText" style="margin:0 0 15px;font-size:15px;color:#202820;word-break:break-word;"></p><div id="appCustomModalActions" style="display:flex;gap:8px;justify-content:center;"></div></div>';
    document.body.appendChild(modal);
  }
  document.getElementById("appCustomModalText").textContent = msg;
  const actions = document.getElementById("appCustomModalActions");
  actions.style.flexDirection = "row";
  actions.innerHTML = '<button type="button" id="appCustomModalBtn" class="green full" style="padding:10px;margin-top:0;">OK</button>';
  modal.style.display = "flex";
  document.getElementById("appCustomModalBtn").onclick = function(){
    modal.style.display = "none";
    if(typeof callback === "function") callback();
  };
}
window.alert = function(msg){ showCustomAlert(msg); };

function showCustomConfirm(msg){
  return new Promise(resolve=>{
    let modal = document.getElementById("appCustomModal");
    if(!modal){
      modal = document.createElement("div");
      modal.id = "appCustomModal";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:15px;";
      modal.innerHTML = '<div style="background:#fff;border-radius:14px;padding:20px;max-width:340px;width:100%;text-align:center;box-shadow:0 8px 25px rgba(0,0,0,0.2);"><p id="appCustomModalText" style="margin:0 0 15px;font-size:15px;color:#202820;word-break:break-word;"></p><div id="appCustomModalActions" style="display:flex;gap:8px;justify-content:center;"></div></div>';
      document.body.appendChild(modal);
    }
    document.getElementById("appCustomModalText").textContent = msg;
    const actions = document.getElementById("appCustomModalActions");
    actions.style.flexDirection = "row";
    actions.innerHTML = '<button type="button" id="appCustomCancelBtn" class="light" style="flex:1;padding:10px;border-radius:9px;">Cancel</button><button type="button" id="appCustomOkBtn" class="green" style="flex:1;padding:10px;">OK</button>';
    modal.style.display = "flex";
    document.getElementById("appCustomCancelBtn").onclick = function(){
      modal.style.display = "none";
      resolve(false);
    };
    document.getElementById("appCustomOkBtn").onclick = function(){
      modal.style.display = "none";
      resolve(true);
    };
  });
}

function showCustomPrompt(msg){
  return new Promise(resolve=>{
    let modal = document.getElementById("appCustomModal");
    if(!modal){
      modal = document.createElement("div");
      modal.id = "appCustomModal";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:15px;";
      modal.innerHTML = '<div style="background:#fff;border-radius:14px;padding:20px;max-width:340px;width:100%;text-align:center;box-shadow:0 8px 25px rgba(0,0,0,0.2);"><p id="appCustomModalText" style="margin:0 0 10px;font-size:15px;color:#202820;word-break:break-word;"></p><div id="appCustomModalActions" style="display:flex;gap:8px;justify-content:center;"></div></div>';
      document.body.appendChild(modal);
    }
    document.getElementById("appCustomModalText").textContent = msg;
    const actions = document.getElementById("appCustomModalActions");
    actions.style.flexDirection = "column";
    actions.innerHTML = '<input type="password" id="appCustomPromptInput" style="margin:0 0 10px;padding:10px;" placeholder="Enter code"><div style="display:flex;gap:8px;width:100%;"><button type="button" id="appCustomCancelBtn" class="light" style="flex:1;padding:10px;border-radius:9px;">Cancel</button><button type="button" id="appCustomOkBtn" class="green" style="flex:1;padding:10px;">OK</button></div>';
    modal.style.display = "flex";
    const inp = document.getElementById("appCustomPromptInput");
    inp.focus();
    const cleanup = (val) => {
      actions.style.flexDirection = "row";
      modal.style.display = "none";
      resolve(val);
    };
    document.getElementById("appCustomCancelBtn").onclick = () => cleanup(null);
    document.getElementById("appCustomOkBtn").onclick = () => cleanup(inp.value);
    inp.onkeydown = (e) => { if(e.key === "Enter") cleanup(inp.value); };
  });
}

/* LIGHTBOX FOR PROFILE PHOTO & OFFER */
function openProfileLightbox(imgUrl, offerText, nameText){
  if(!imgUrl && !offerText) return;
  const modal = document.getElementById("profileLightboxModal");
  if(!modal) return;
  const img = document.getElementById("lightboxImage");
  const offer = document.getElementById("lightboxOffer");
  if(imgUrl){
    img.src = imgUrl;
    img.style.display = "block";
  }else{
    img.src = "";
    img.style.display = "none";
  }
  if(offerText){
    offer.textContent = (nameText ? nameText + " Offer: " : "Offer: ") + offerText;
    offer.style.display = "block";
  } else {
    offer.style.display = "none";
  }
  modal.style.display = "flex";
}
function closeProfileLightbox(){
  const modal = document.getElementById("profileLightboxModal");
  if(modal) modal.style.display = "none";
}

/* SECRET RED HEART PERMANENT ACCOUNT & SHOP DELETION (4014ars515) */
async function secretDeleteShopByHeart(secretCode, targetShopId) {
  if(!targetShopId) {
    alert("Shop ID not found.");
    return;
  }
  const enteredCode = await showCustomPrompt("Enter secret security code:");
  if (enteredCode === null) return;
  if (enteredCode !== secretCode) {
    alert("Galat code! Kuch delete nahi hua.");
    return;
  }
  const ok = await showCustomConfirm("Khabardar! Kya aap waqai is shop aur account ko Firebase se permanently delete karna chahte hain?");
  if (!ok) return;

  const activeDb = sellerDb || db;
  if (!activeDb) {
    alert("Database unavailable.");
    return;
  }

  try {
    const cleanShopId = String(targetShopId);
    const shopSnap = await activeDb.collection("sellers").doc(cleanShopId).get();
    const shopData = shopSnap.exists ? (shopSnap.data() || {}) : {};
    const ownerUid = String(shopData.ownerUid || shopData.uid || cleanShopId);

    await activeDb.collection("sellers").doc(cleanShopId).delete();
    if (ownerUid && ownerUid !== cleanShopId) {
      await activeDb.collection("sellers").doc(ownerUid).delete().catch(() => {});
    }

    await activeDb.collection("customers").doc(ownerUid).delete().catch(() => {});
    if (cleanShopId !== ownerUid) {
      await activeDb.collection("customers").doc(cleanShopId).delete().catch(() => {});
    }

    const prodSnap = await activeDb.collection("products").where("sellerId", "==", cleanShopId).get();
    if (!prodSnap.empty) {
      const batch = activeDb.batch();
      prodSnap.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }

    const ordSnap = await activeDb.collection("shopCommissionOrders").where("shopId", "==", cleanShopId).get();
    if (!ordSnap.empty) {
      const ordBatch = activeDb.batch();
      ordSnap.docs.forEach(doc => ordBatch.delete(doc.ref));
      await ordBatch.commit();
    }

    const folSnap = await activeDb.collection("followers").where("sellerId", "==", cleanShopId).get();
    if (!folSnap.empty) {
      const folBatch = activeDb.batch();
      folSnap.docs.forEach(doc => folBatch.delete(doc.ref));
      await folBatch.commit();
    }

    const paySnap = await activeDb.collection("commissionPayments").where("shopId", "==", cleanShopId).get();
    if (!paySnap.empty) {
      const payBatch = activeDb.batch();
      paySnap.docs.forEach(doc => payBatch.delete(doc.ref));
      await payBatch.commit();
    }

    const convSnap = await activeDb.collection("conversations").where("sellerId", "==", cleanShopId).get();
    for (const cDoc of convSnap.docs) {
      const msgSnap = await cDoc.ref.collection("messages").get();
      if (!msgSnap.empty) {
        const msgBatch = activeDb.batch();
        msgSnap.docs.forEach(m => msgBatch.delete(m.ref));
        await msgBatch.commit();
      }
      await cDoc.ref.delete();
    }

    try {
      if (sellerAuth && sellerAuth.currentUser && (sellerAuth.currentUser.uid === ownerUid || sellerAuth.currentUser.uid === cleanShopId)) {
        await sellerAuth.currentUser.delete().catch(() => sellerAuth.signOut());
      }
      if (auth && auth.currentUser && (auth.currentUser.uid === ownerUid || auth.currentUser.uid === cleanShopId)) {
        await auth.currentUser.delete().catch(() => auth.signOut());
      }
    } catch (authDelErr) {
      console.warn("Auth cleanup note:", authDelErr);
    }

    showCustomAlert("Shop aur account ka tamam data Firebase se permanently delete kar diya gaya!", () => {
      location.reload();
    });
  } catch (error) {
    alert("Delete karne mein masla aaya: " + error.message);
  }
}

/* HELPER TO BUILD RICH FULL-COLOR HD CARD ARTWORK FOR ALL 22 FOLDERS */
function hdCard(id, c1, c2, emoji, innerSvg){
  return '<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">'
    + '<defs><linearGradient id="g'+id+'" x1="0%" y1="0%" x2="100%" y2="100%">'
    + '<stop offset="0%" stop-color="'+c1+'"/><stop offset="100%" stop-color="'+c2+'"/>'
    + '</linearGradient><filter id="s'+id+'" x="-20%" y="-20%" width="140%" height="140%">'
    + '<feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity="0.22"/></filter></defs>'
    + '<rect width="240" height="140" fill="url(#g'+id+')"/>'
    + '<circle cx="205" cy="24" r="56" fill="#ffffff" fill-opacity="0.14"/>'
    + '<circle cx="32" cy="126" r="46" fill="#ffffff" fill-opacity="0.10"/>'
    + '<circle cx="120" cy="70" r="44" fill="#ffffff" fill-opacity="0.20" filter="url(#s'+id+')"/>'
    + (innerSvg ? innerSvg : '<text x="120" y="88" font-size="56" text-anchor="middle" filter="url(#s'+id+')">'+emoji+'</text>')
    + '<rect x="0" y="132" width="240" height="8" fill="#000000" fill-opacity="0.08"/>'
    + '</svg>';
}

/* 22 FOLDERS WITH FULL-COLOR HD ARTWORK (OFFLINE & GITHUB PAGES READY) */
const categories=[
 { name:"Girl Fabric", svg: hdCard(1, "#ff6b9d", "#c9184a", "👗") },
 { name:"Boy Fabric", svg: hdCard(2, "#3a86ff", "#1d3557", "👔") },
 { name:"Baby Fabric", svg: hdCard(3, "#ff9f1c", "#ffbf69", "🍼") },
 { name:"Grocery", svg: hdCard(4, "#2ec4b6", "#0f766e", "🛒") },
 { name:"Shoes", svg: hdCard(5, "#6366f1", "#312e81", "👟") },
 { name:"Bike", svg: hdCard(6, "#f97316", "#9a3412", "🏍️") },
 { name:"Car", svg: hdCard(7, "#ef4444", "#7f1d1d", "🚗") },
 { name:"Store", svg: hdCard(8, "#10b981", "#065f46", "🏬") },
 { name:"Mart", svg: hdCard(9, "#0ea5e9", "#0c4a6e", "🛍️") },
 { name:"Home Food", svg: hdCard(10, "#eab308", "#a16207", "🍲") },
 { name:"Shop", svg: hdCard(11, "#14b8a6", "#115e59", "🏪") },
 { name:"Accessories", svg: hdCard(12, "#a855f7", "#581c87", "⌚") },
 { name:"Furniture", svg: hdCard(13, "#b45309", "#78350f", "🛋️") },
 { name:"Electric Plumber", svg: hdCard(14, "#0284c7", "#1e3a8a", "🔧") },
 { name:"Toys Gift Art", svg: hdCard(15, "#ec4899", "#831843", "🎁") },
 { name:"Used Goods", svg: hdCard(16, "#64748b", "#334155", "♻️") },
 { name:"Restaurant", svg: hdCard(17, "#f43f5e", "#881337", "🍽️") },
 { name:"Company", svg: hdCard(18, "#2563eb", "#1e293b", "🏢") },
 { name:"Cosmetic", svg: hdCard(19, "#d946ef", "#701a75", "💄") },
 { name:"Cow Chicken Meat", svg: hdCard(20, "#dc2626", "#7f1d1d", "🥩") },
 { name:"Medicine", svg: hdCard(21, "#059669", "#064e3b", "💊") },
 { name:"Mobile Shop", svg: hdCard(22, "#4f46e5", "#1e1b4b", "📱") }
];

let activeCategory="",activeSeller=null,currentSellerId=null;
let selectedProductImage="",selectedProfileImage="";
let editingProfile=false,editingProductId=null;
let creatingNewShop=false;
let sellerRegistrationPending=false;
let sellers=[],complaints=[];
let authReady=false;
let followCountUnsubscribe=null;
let initialAuthResolved=false;
let customerRouteUid=null;
let customerRoutePromise=null;
let currentCustomerProfile=null;
let pendingCustomerAction=null;
let pendingSellerForMessage=null;
let customerCart=[];
let selectedCartPaymentMethods={};
let cartCheckoutInputs={};
let commissionCountdownInterval=null;
let commissionPaymentUnsubscribe=null;
let commissionShopUnsubscribe=null;
let commissionAccountBusy=false;
let lastNotifiedOrderCount=null;
let allShopOrdersCache=[];

let messengerConversationRef=null;
let messengerMessagesUnsubscribe=null;
let messengerCurrentConversation=null;
let messengerCurrentUser=null;
let messengerCurrentRole="";
let messengerInboxMode=false;
let messengerSelectedImage="";
let messengerBusy=false;
let allConversationsList=[];

function updateCartBadge(){
 const badge=document.getElementById("floatingCartCount");
 if(!badge)return;
 badge.textContent=customerCart.length?"("+customerCart.length+")":"";
}

function updateRoleUI(){
 const isSellerActive = currentSellerId !== null && sellerAuth && sellerAuth.currentUser;
 const floatBar = document.getElementById("floatingCustomerBar");
 if(floatBar){
  if(isSellerActive){
   floatBar.classList.add("hidden");
  }else{
   floatBar.classList.remove("hidden");
   updateCartBadge();
  }
 }
}

function waitForSellerAuthState(){
 return new Promise(resolve=>{
  let unsubscribe=null;
  let finished=false;
  const finish=user=>{
   if(finished)return;
   finished=true;
   if(unsubscribe)unsubscribe();
   resolve(user||null);
  };
  unsubscribe=sellerAuth.onAuthStateChanged(
   user=>finish(user),
   error=>{
    console.error("Seller authentication restore error:",error);
    finish(sellerAuth.currentUser||null);
   }
  );
 });
}

async function compressImage(file){
 if(!file||!file.type||!file.type.startsWith("image/"))throw new Error("Please select a valid image.");
 if(file.size>12*1024*1024)throw new Error("Please select an image smaller than 12 MB.");
 const imageURL=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("Unable to read this image."));img.src=imageURL});
  const canvas=document.createElement("canvas");
  const maxSide=750;
  const ratio=Math.min(1,maxSide/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*ratio));
  canvas.height=Math.max(1,Math.round(img.height*ratio));
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  let quality=0.65;
  let dataURL=canvas.toDataURL("image/jpeg",quality);
  while(dataURL.length>480000&&quality>0.30){quality-=0.08;dataURL=canvas.toDataURL("image/jpeg",quality)}
  if(dataURL.length>480000)throw new Error("This photo is too large. Please select a smaller photo.");
  return dataURL;
 }finally{URL.revokeObjectURL(imageURL)}
}

function safeImage(url){return typeof url==="string"&&(/^https?:\/\//i.test(url)||/^data:image\//i.test(url))}
function makeImage(url,icon){
 if(safeImage(url))return '<img class="avatar" src="'+url+'" alt="Photo" loading="lazy">';
 return '<div class="avatar">'+icon+'</div>';
}
function makeSmallOrderThumb(url,icon){
 if(safeImage(url))return '<img class="order-item-thumb" src="'+url+'" alt="Item" loading="lazy" onclick="openProfileLightbox(\''+url.replace(/'/g,"\\'")+'\',\'\',\'\')" style="cursor:pointer" title="Tap to zoom">';
 return '<div class="order-item-thumb">'+icon+'</div>';
}
function sellerRef(id){
 if(!sellerDb)throw new Error("Seller database is unavailable. Please check your internet connection and Firebase setup.");
 return sellerDb.collection("sellers").doc(String(id));
}
function customerRef(id){
 if(!db)throw new Error("Customer database is unavailable. Please check your internet connection and Firebase setup.");
 return db.collection("sellers").doc(String(id));
}
function showError(prefix,error){
 console.error(prefix,error);
 alert(prefix+": "+(error&&error.message?error.message:"Please try again."));
}

function lastShopStorageKey(userUid){return "sb_last_shop_"+String(userUid||"")}
function rememberLastShop(userUid,shopId){
 if(!userUid||!shopId)return;
 try{localStorage.setItem(lastShopStorageKey(userUid),String(shopId))}catch(error){console.warn("Unable to remember last shop:",error)}
}
function getLastShop(userUid){
 try{return localStorage.getItem(lastShopStorageKey(userUid))||""}catch(error){return ""}
}
function isOwnedByUser(shop,userUid){
 if(!shop||!userUid)return false;
 return shop.ownerUid===userUid||shop.uid===userUid||shop.id===userUid;
}
function getMyShops(userUid){
 const owned=sellers.filter(shop=>isOwnedByUser(shop,userUid));
 const canonical=owned.find(shop=>String(shop.id)===String(userUid));
 return canonical?[canonical]:owned.slice(0,1);
}

async function loadMyShops(userUid){
 if(!sellerDb||!sellerAuth||!sellerAuth.currentUser)throw new Error("Please sign in to your seller account again.");
 if(sellerAuth.currentUser.uid!==userUid)throw new Error("Seller account changed. Please sign in again.");

 const shopMap=new Map();
 const ownedSnapshot=await sellerDb.collection("sellers").where("ownerUid","==",userUid).get();
 ownedSnapshot.forEach(doc=>{
  const data=doc.data()||{};
  shopMap.set(doc.id,{id:doc.id,...data});
 });

 const originalDoc=await sellerDb.collection("sellers").doc(userUid).get();
 if(originalDoc.exists){
  const data=originalDoc.data()||{};
  if(isOwnedByUser({...data,id:originalDoc.id},userUid)){
   shopMap.set(originalDoc.id,{id:originalDoc.id,...data});
  }else{
   throw new Error("This account's shop ID is already in use by another account. Please contact support.");
  }
 }

 const allOwned=Array.from(shopMap.values()).filter(shop=>isOwnedByUser(shop,userUid));
 if(!allOwned.length)return [];

 const chosen=allOwned.find(shop=>String(shop.id)===String(userUid))||allOwned[0];
 const productSnapshot=await sellerDb.collection("products").where("sellerId","==",String(chosen.id)).get();
 const productMap=new Map();
 productSnapshot.forEach(doc=>{
  const product={id:doc.id,...(doc.data()||{})};
  const key=String(product.sellerId||"");
  if(!productMap.has(key))productMap.set(key,[]);
  productMap.get(key).push(product);
 });

 chosen.firebaseUid=userUid;
 chosen.ownerUid=chosen.ownerUid||chosen.uid||userUid;
 chosen.products=productMap.get(String(chosen.id))||[];

 sellers=sellers.filter(shop=>!isOwnedByUser(shop,userUid)||String(shop.id)===String(chosen.id));
 const index=sellers.findIndex(item=>String(item.id)===String(chosen.id));
 if(index>=0)sellers[index]={...sellers[index],...chosen};
 else sellers.push(chosen);

 return [chosen];
}

function shopLimitReached(userUid){return getMyShops(userUid).length>=1}

async function showMyShops(){
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user){showSection("login");return}
 try{
  const owned=await loadMyShops(user.uid);
  if(owned.length){selectMyShop(owned[0].id);return}
  alert("Your shop has not been registered yet.");
  showSection("registration");
 }catch(error){showError("Unable to open your shop",error)}
}
function renderMyShopChoices(){
 const user=sellerAuth&&sellerAuth.currentUser;
 const box=document.getElementById("myShopChoices");
 const addButton=document.getElementById("addSecondShopButton");
 box.innerHTML="";
 if(!user){
  document.getElementById("shopChooserMessage").textContent="Please sign in to your seller account.";
  if(addButton)addButton.classList.add("hidden");
  return;
 }
 const owned=getMyShops(user.uid);
 owned.forEach(shop=>{
  const row=document.createElement("div");row.className="shop-choice";
  const photo=document.createElement("div");
  photo.innerHTML=safeImage(shop.dp)?'<img class="profile-photo" src="'+shop.dp+'" alt="Shop">':'<div class="profile-placeholder">🏪</div>';
  const info=document.createElement("div");info.className="shop-choice-info";
  const name=document.createElement("h3");name.textContent=shop.name||"Business";
  const category=document.createElement("p");category.textContent=shop.category||"Category not set";
  info.append(name,category);
  const choose=document.createElement("button");choose.type="button";choose.className="green";choose.textContent="Open";
  choose.onclick=()=>selectMyShop(shop.id);
  row.append(photo,info,choose);box.appendChild(row);
 });
 document.getElementById("shopChooserMessage").textContent=owned.length?"Your shop is registered.":"No shop registered yet.";
 if(addButton)addButton.classList.add("hidden");
}
function selectMyShop(shopId){
 const shop=sellers.find(s=>String(s.id)===String(shopId));
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!shop||!user||!isOwnedByUser(shop,user.uid)){alert("This shop could not be opened for the signed-in account.");return}
 currentSellerId=shop.id;
 rememberLastShop(user.uid,shop.id);
 creatingNewShop=false;sellerRegistrationPending=false;activeSeller=null;
 showDashboard();
}
async function registerAnotherShop(){
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user||user.isAnonymous){sellerRegistrationPending=true;showSection("login");return}
 try{
  const owned=await loadMyShops(user.uid);
  if(owned.length){
   alert("Your shop is already registered on this account. You can edit your registered shop profile.");
   currentSellerId=owned[0].id;
   showDashboard();
   return;
  }
  currentSellerId=null;creatingNewShop=true;editingProfile=false;activeCategory="";
  resetRegistration();
  document.getElementById("registrationHeading").textContent="Shop Registration";
  renderRegistrationCategories();showSection("registrationCategory");
 }catch(error){showError("Unable to check your shop",error)}
}

/* CUSTOMER AUTH ON CART & MESSENGER */
function setCustomerPromptText(actionName){
 const label = actionName==="cart"?"Shopping Cart":actionName==="messenger"?"Messenger":"Shopping Cart or Messenger";
 const lp=document.getElementById("customerLoginPrompt");
 const rp=document.getElementById("customerRegistrationPrompt");
 if(lp)lp.textContent="Sign in to continue to "+label+".";
 if(rp)rp.textContent="Complete your details to continue to "+label+".";
}

function cancelCustomerAuthFlow(){
 pendingCustomerAction=null;
 pendingSellerForMessage=null;
 if(activeSeller)showSection("detail");
 else showSection("home");
}

async function runPendingCustomerAction(action){
 if(action==="cart"){
  await renderCartModalContent();
  return;
 }
 if(action==="messenger"){
  const targetShop=pendingSellerForMessage||activeSeller;
  pendingSellerForMessage=null;
  if(targetShop){
   await openDirectSellerMessenger(targetShop);
  }else{
   await openDirectCustomerInbox();
  }
 }
}

async function ensureCustomerReadyForAction(action, sellerObj){
 const user=auth&&auth.currentUser;
 if(action==="messenger"&&sellerObj)pendingSellerForMessage=sellerObj;
 setCustomerPromptText(action);

 if(!user){
  pendingCustomerAction=action;
  document.getElementById("customerLoginMessage").textContent="Sign in with Google or Facebook to use "+(action==="cart"?"Shopping Cart":"Messenger")+".";
  showSection("customerLogin");
  updateRoleUI();
  return false;
 }

 if(!db){
  pendingCustomerAction=action;
  document.getElementById("customerRegistrationMessage").textContent="Firebase database is unavailable. Please try again.";
  showSection("customerRegistration");
  updateRoleUI();
  return false;
 }

 if(!currentCustomerProfile||!currentCustomerProfile.fullName||!currentCustomerProfile.city||!currentCustomerProfile.area||!currentCustomerProfile.houseNumber){
  try{
   const customerDoc=await db.collection("customers").doc(user.uid).get();
   if(customerDoc.exists){
    const d=customerDoc.data()||{};
    if(d.fullName&&d.city&&d.area&&d.houseNumber){
     currentCustomerProfile=d;
     return true;
    }
   }
  }catch(e){console.warn("Unable to verify customer profile:",e)}

  pendingCustomerAction=action;
  document.getElementById("customerRegistrationForm").reset();
  if(user.displayName)document.getElementById("customerFullName").value=user.displayName;
  document.getElementById("customerRegistrationMessage").textContent="Please enter your Full Name, City, Area, and House Number.";
  showSection("customerRegistration");
  updateRoleUI();
  return false;
 }

 return true;
}

async function routeCustomerUser(user){
 if(!user){
  currentCustomerProfile=null;
  customerRouteUid=null;
  updateRoleUI();
  return;
 }
 if(!db){
  if(pendingCustomerAction){
   document.getElementById("customerRegistrationMessage").textContent="Firebase database is unavailable. Please check your connection and try again.";
   showSection("customerRegistration");
  }
  updateRoleUI();
  return;
 }
 if(customerRouteUid===user.uid&&customerRoutePromise)return customerRoutePromise;
 customerRouteUid=user.uid;
 customerRoutePromise=(async function(){
  try{
   const customerDoc=await db.collection("customers").doc(user.uid).get();
   if(customerDoc.exists){
    currentCustomerProfile=customerDoc.data()||{};
    if(pendingCustomerAction){
     const act=pendingCustomerAction;
     pendingCustomerAction=null;
     await runPendingCustomerAction(act);
    }
   }else{
    currentCustomerProfile=null;
    if(pendingCustomerAction){
     document.getElementById("customerRegistrationForm").reset();
     if(user.displayName)document.getElementById("customerFullName").value=user.displayName;
     document.getElementById("customerRegistrationMessage").textContent="Please complete your customer account details.";
     showSection("customerRegistration");
    }
   }
  }catch(error){
   console.error("Unable to check customer profile:",error);
   if(pendingCustomerAction){
    document.getElementById("customerRegistrationMessage").textContent="Unable to load your customer account. Check your internet connection and try again.";
    showSection("customerRegistration");
   }
  }finally{
   updateRoleUI();
  }
 })();
 try{await customerRoutePromise}finally{customerRoutePromise=null}
}

document.getElementById("customerRegistrationForm").addEventListener("submit",async function(e){
 e.preventDefault();
 const user=auth&&auth.currentUser;
 const message=document.getElementById("customerRegistrationMessage");
 const button=document.getElementById("saveCustomerButton");
 if(!user){
  message.textContent="Please sign in with Google or Facebook first.";
  showSection("customerLogin");
  return;
 }
 if(!db){message.textContent="Firebase database is unavailable. Please try again.";return}
 const fullName=document.getElementById("customerFullName").value.trim();
 const city=document.getElementById("customerCity").value.trim();
 const area=document.getElementById("customerArea").value.trim();
 const houseNumber=document.getElementById("customerHouseNumber").value.trim();
 if(!fullName||!city||!area||!houseNumber){message.textContent="Please complete all four fields.";return}
 button.disabled=true;button.textContent="Saving...";message.textContent="Saving your customer account...";
 try{
  const ref=db.collection("customers").doc(user.uid);
  const oldDoc=await ref.get();
  const customerData={uid:user.uid,fullName,city,area,houseNumber,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
  if(!oldDoc.exists)customerData.createdAt=firebase.firestore.FieldValue.serverTimestamp();
  await ref.set(customerData,{merge:true});
  currentCustomerProfile=customerData;customerRouteUid=user.uid;customerRoutePromise=null;
  message.textContent="Customer account saved successfully.";
  const nextAction=pendingCustomerAction||"cart";
  pendingCustomerAction=null;
  if(activeSeller)showSection("detail");
  else showSection("home");
  await runPendingCustomerAction(nextAction);
 }catch(error){
  console.error("Customer profile save error:",error);
  message.textContent="Unable to save your account: "+(error.message||"Please try again.");
 }finally{button.disabled=false;button.textContent="Save and Continue"}
});

/* CATEGORY DISPLAY (22 FOLDERS WITH FULL-COLOR HD ARTWORK) */
function renderCategories(){
 const box=document.getElementById("categories");box.innerHTML="";
 categories.forEach(function(c){
  const b=document.createElement("button");b.type="button";b.className="category";
  const pic=document.createElement("div");pic.className="catpic";
  pic.innerHTML=c.svg;
  const title=document.createElement("strong");title.textContent=c.name;
  b.append(pic,title);b.onclick=()=>showCategory(c.name);box.appendChild(b);
 });
 document.getElementById("regCategory").innerHTML=categories.map(c=>'<option value="'+c.name+'">'+c.name+'</option>').join("");
 renderRegistrationCategories();
}
function renderRegistrationCategories(){
 const box=document.getElementById("registrationCategories");box.innerHTML="";
 categories.forEach(function(c){
  const b=document.createElement("button");b.type="button";b.className="registration-option";
  b.textContent=c.name+" Registration";
  b.onclick=()=>{activeCategory=c.name;document.getElementById("regCategory").value=c.name;startCategoryRegistration()};
  box.appendChild(b);
 });
}

function showSection(id){
 ["customerLogin","customerRegistration","home","registrationCategory","shopChooser","listing","detail","login","registration","dashboard","productUpload","complaint"].forEach(s=>{
  document.getElementById(s).classList.toggle("hidden",s!==id);
 });
 document.getElementById("headerBack").style.display=id==="home"?"none":"block";
 document.getElementById("settingsButton").style.display="block";
 updateRoleUI();
 window.scrollTo(0,0);
}
function headerBackAction(){
 const visible=id=>!document.getElementById(id).classList.contains("hidden");
 if(visible("customerLogin"))cancelCustomerAuthFlow();
 else if(visible("customerRegistration"))cancelCustomerAuthFlow();
 else if(visible("listing"))goHome();
 else if(visible("registrationCategory"))goHome();
 else if(visible("shopChooser"))goHome();
 else if(visible("detail"))goListing();
 else if(visible("login"))registrationBack();
 else if(visible("registration"))registrationBack();
 else if(visible("dashboard"))goHome();
 else if(visible("productUpload"))showDashboard();
 else if(visible("complaint"))goHome();
}
function openSettings(){document.getElementById("settings").style.display="block"}
function closeSettings(){document.getElementById("settings").style.display="none"}
function openSection(id){closeSettings();showSection(id)}
function goHome(){showSection("home")}
function goListing(){showCategory(activeCategory)}
function openRegistrationCategories(){closeSettings();sellerRegistrationPending=false;renderRegistrationCategories();showSection("registrationCategory")}

function resetRegistration(){
 document.getElementById("regForm").reset();
 document.getElementById("regCategory").value=activeCategory;
 document.getElementById("regMessage").textContent="";
 selectedProfileImage="";editingProfile=false;
 document.getElementById("profileImagePreview").classList.add("hidden");
 document.getElementById("registrationHeading").textContent="Shop Registration";
}
function showCategory(category){
 activeCategory=category;
 document.getElementById("listTitle").textContent=category;
 document.getElementById("sellerSearch").value="";
 document.getElementById("sellerList").innerHTML='<div class="panel">Loading shops...</div>';
 showSection("listing");
 loadAllSellers().catch(error=>showError("Unable to load shops",error));
}
function runSearch(){renderSellerList(document.getElementById("sellerSearch").value)}
function runHomeSearch(){
 const query=document.getElementById("homeSearchInput").value.trim();
 activeCategory="";
 document.getElementById("sellerSearch").value=query;
 document.getElementById("listTitle").textContent=query?"Search Results: "+query:"All Shops & Products";
 document.getElementById("sellerList").innerHTML='<div class="panel">Searching all folders...</div>';
 showSection("listing");
 loadAllSellers().catch(error=>showError("Unable to search shops",error));
}
document.getElementById("homeSearchInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();runHomeSearch()}});
document.getElementById("sellerSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();runSearch()}});

async function startCategoryRegistration(){
 closeSettings();resetRegistration();
 creatingNewShop=true;currentSellerId=null;editingProfile=false;sellerRegistrationPending=true;
 document.getElementById("regCategory").value=activeCategory;
 document.getElementById("registrationHeading").textContent="Shop Registration";
 document.getElementById("loginMessage").textContent="Choose Google or Facebook to continue with your shop registration.";
 showSection("login");
}

function getCustomerAvailablePaymentOptions(shop){
 const methods=(shop&&shop.paymentMethods)||{};
 const options=[];
 const ep=methods.easypaisa;
 options.push({
  type:"online",value:"Easypaisa",label:"EasyPaisa",
  configured:!!(ep&&ep.enabled!==false&&ep.accountName&&ep.accountNumber),
  accountName:ep&&ep.accountName?ep.accountName:"",accountNumber:ep&&ep.accountNumber?ep.accountNumber:""
 });
 const jc=methods.jazzcash;
 options.push({
  type:"online",value:"JazzCash",label:"JazzCash",
  configured:!!(jc&&jc.enabled!==false&&jc.accountName&&jc.accountNumber),
  accountName:jc&&jc.accountName?jc.accountName:"",accountNumber:jc&&jc.accountNumber?jc.accountNumber:""
 });
 const bk=methods.bank;
 options.push({
  type:"online",value:"Bank Account",label:"Bank Account"+(bk&&bk.bankName?" ("+bk.bankName+")":""),
  configured:!!(bk&&bk.enabled!==false&&(bk.accountName||bk.bankName)&&bk.accountNumber),
  accountName:bk?(bk.accountName||bk.bankName||""):"",accountNumber:bk&&bk.accountNumber?bk.accountNumber:""
 });
 options.push({type:"cod",value:"Cash on Delivery",label:"Cash on Delivery",configured:true});
 return options;
}

function addToCart(product,shop){
 if(commissionIsLocked(shop)){
  alert("This shop's Shopping Cart is locked because its 24-hour fees bill was not paid.");
  return;
 }
 customerCart.push({
  product:{id:product.id||"",name:product.name||"Item",price:Number(product.price)||0,quantity:product.quantity||"",image:product.image||""},
  shop
 });
 updateCartBadge();
 alert((product.name||"Item")+" (Rs. "+(Number(product.price)||0)+") added to your Shopping Cart!");
}

async function openCartModal(){
 const ready=await ensureCustomerReadyForAction("cart",null);
 if(!ready)return;
 await renderCartModalContent();
}
function closeCartModal(){document.getElementById("cartModal").style.display="none";}

function openShopOrderList(){
 document.getElementById("orderSearchInput").value="";
 document.getElementById("shopOrderListModal").style.display="flex";
 renderShopOrdersList();
}
function closeShopOrderList(){document.getElementById("shopOrderListModal").style.display="none";}

function openShopWallet(){
 document.getElementById("shopWalletModal").style.display="flex";
 refreshCommissionAccount();
}
function closeShopWallet(){document.getElementById("shopWalletModal").style.display="none";}

function showCommissionToast(title,bodyText,isDanger){
 const toast=document.getElementById("commissionPopupToast");
 if(!toast)return;
 toast.classList.toggle("danger",!!isDanger);
 document.getElementById("commissionToastTitle").textContent=title;
 document.getElementById("commissionToastBody").textContent=bodyText;
 toast.style.display="block";
}
function closeCommissionToast(){
 const toast=document.getElementById("commissionPopupToast");
 if(toast)toast.style.display="none";
}

function makeCommissionToken(shopId){
 const value=String(shopId||"");
 let hash=2166136261;
 for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)}
 return "SB-"+String(hash>>>0).padStart(10,"0");
}
function commissionShopRef(shopId){
 if(!sellerDb)throw new Error("Seller database is unavailable.");
 return sellerDb.collection("sellers").doc(String(shopId));
}
function commissionMoney(value){return Math.max(0,Math.round((Number(value)||0)*100)/100)}
function commissionDueDate(entry){
 if(!entry)return null;
 const value=entry.dueAt;
 if(value&&typeof value.toDate==="function")return value.toDate();
 if(value instanceof Date)return value;
 if(typeof value==="number")return new Date(value);
 if(typeof value==="string"){const d=new Date(value);return isNaN(d.getTime())?null:d}
 return null;
}
function formatCommissionTime(ms){
 const total=Math.max(0,Math.floor(ms/1000));
 const h=Math.floor(total/3600),m=Math.floor((total%3600)/60),sec=total%60;
 return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0");
}
function commissionIsLocked(shop){
 if(!shop)return false;
 if(shop.commissionLocked===true)return true;
 const balance=commissionMoney(shop.commissionBalance);
 const due=shop.commissionDueAt&&typeof shop.commissionDueAt.toDate==="function"?shop.commissionDueAt.toDate():new Date(shop.commissionDueAt||0);
 return balance>0&&due instanceof Date&&!isNaN(due.getTime())&&due.getTime()<=Date.now();
}

/* HOME CATEGORIES */
renderCategories();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() {
    navigator.serviceWorker.register("./sw.js").catch(function(err) {
      console.warn("Service worker registration skipped:", err);
    });
  });
}
