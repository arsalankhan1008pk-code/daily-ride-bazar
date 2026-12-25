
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
  auth.getRedirectResult().then(async result=>{
    if(result&&result.user){sessionStorage.removeItem("drb_customer_login_provider");await routeCustomerUser(result.user);}
  }).catch(error=>{
    console.error("Customer redirect login error:",error);
    const message=document.getElementById("customerLoginMessage");
    if(message)message.textContent="Facebook/Google login wapas app mein nahi aa saka. Firebase aur Meta redirect settings check karein.";
  });
  sellerPersistenceReady=sellerAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error=>console.error("Unable to set seller login persistence:",error));
  sellerAuth.getRedirectResult().then(async result=>{
    if(result&&result.user){sessionStorage.removeItem("drb_seller_login_provider");await handleSignedInUser(result.user);}
  }).catch(error=>console.error("Seller redirect login error:",error));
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
  document.getElementById("profileLightboxModal").style.display = "none";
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

/* 24 MARKETPLACE FOLDERS: real HD category photos loaded from Unsplash */
const categories=[
{
 name:"Girl Fabric",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M46 28 L53 35 L67 35 L74 28 L86 38 L79 48 L73 44 L78 90 L42 90 L47 44 L41 48 L34 38 Z" fill="#0d5424"/><path d="M46 56 L74 56" stroke="#ffffff" stroke-width="2.5"/><path d="M53 35 Q60 41 67 35" stroke="#ffffff" stroke-width="2" fill="none"/></svg>'
},
{
 name:"Boy Fabric",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M44 29 L53 35 L67 35 L76 29 L90 42 L81 53 L74 47 L74 90 L46 90 L46 47 L39 53 L30 42 Z" fill="#0d5424"/><path d="M53 35 L60 43 L67 35" stroke="#ffffff" stroke-width="2.2" fill="none"/><line x1="60" y1="43" x2="60" y2="90" stroke="#ffffff" stroke-width="2.2"/><rect x="64" y="51" width="7" height="8" rx="1" fill="#ffffff"/></svg>'
},
{
 name:"Baby Fabric",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M43 32 L52 37 L68 37 L77 32 L89 45 L80 55 L74 49 L74 78 C74 85 68 89 60 89 C52 89 46 85 46 78 L46 49 L40 55 L31 45 Z" fill="#0d5424"/><circle cx="60" cy="59" r="7" fill="none" stroke="#ffffff" stroke-width="2.2"/><circle cx="55" cy="83" r="2" fill="#ffffff"/><circle cx="65" cy="83" r="2" fill="#ffffff"/></svg>'
},
{
 name:"Grocery",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="38" y="31" width="14" height="22" rx="3" fill="#0d5424"/><circle cx="72" cy="43" r="11" fill="#0d5424"/><path d="M30 52 L90 52 L82 88 L38 88 Z" fill="#0d5424"/><line x1="47" y1="60" x2="49" y2="80" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/><line x1="60" y1="60" x2="60" y2="80" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/><line x1="73" y1="60" x2="71" y2="80" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/></svg>'
},
{
 name:"Shoes",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M26 73 L26 48 L42 48 L53 59 L84 62 C91 63 95 68 95 74 L95 77 L26 77 Z" fill="#0d5424"/><rect x="24" y="79" width="72" height="5.5" rx="2.5" fill="#0d5424"/><line x1="51" y1="55" x2="57" y2="51" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><line x1="58" y1="59" x2="64" y2="55" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><path d="M33 70 L70 70" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/></svg>'
},
{
 name:"Bike",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><circle cx="34" cy="72" r="14" fill="none" stroke="#0d5424" stroke-width="5"/><circle cx="34" cy="72" r="4.5" fill="#0d5424"/><circle cx="86" cy="72" r="14" fill="none" stroke="#0d5424" stroke-width="5"/><circle cx="86" cy="72" r="4.5" fill="#0d5424"/><path d="M34 72 L50 56 L66 56 L74 44 L86 72 M50 56 L62 72 L34 72 M64 42 L77 42" stroke="#0d5424" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M43 52 L58 52 L53 58 L41 58 Z" fill="#0d5424"/><rect x="26" y="70" width="24" height="4.5" rx="2" fill="#0d5424"/></svg>'
},
{
 name:"Car",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M22 67 C22 57 30 53 40 51 L52 42 C61 40 73 42 82 50 L94 55 C98 57 99 63 97 68 L22 68 Z" fill="#0d5424"/><path d="M46 51 L55 44 C62 43 71 44 78 51 Z" fill="#ffffff"/><circle cx="37" cy="70" r="10.5" fill="#0d5424" stroke="#ffffff" stroke-width="2.5"/><circle cx="37" cy="70" r="4.5" fill="#ffffff"/><circle cx="83" cy="70" r="10.5" fill="#0d5424" stroke="#ffffff" stroke-width="2.5"/><circle cx="83" cy="70" r="4.5" fill="#ffffff"/></svg>'
},
{
 name:"Store",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="31" y="31" width="58" height="12" rx="2.5" fill="#0d5424"/><rect x="33" y="46" width="54" height="42" rx="3" fill="#0d5424"/><rect x="41" y="54" width="17" height="15" rx="2" fill="#ffffff"/><rect x="64" y="61" width="15" height="27" rx="2" fill="#ffffff"/><rect x="27" y="88" width="66" height="5" rx="2" fill="#0d5424"/></svg>'
},
{
 name:"Mart",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M26 37 L37 37 L46 72 L84 72 L92 46 L40 46" stroke="#0d5424" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="51" y="34" width="13" height="10" rx="1.5" fill="#0d5424"/><rect x="67" y="37" width="12" height="7" rx="1.5" fill="#0d5424"/><circle cx="50" cy="84" r="6.5" fill="#0d5424"/><circle cx="79" cy="84" r="6.5" fill="#0d5424"/></svg>'
},
{
 name:"Home Food",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M45 34 Q42 26 47 20 M60 32 Q57 24 62 18 M75 34 Q72 26 77 20" stroke="#0d5424" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="60" cy="44" rx="24" ry="5" fill="#0d5424"/><path d="M39 46 C33 56 33 79 45 89 L75 89 C87 79 87 56 81 46 Z" fill="#0d5424"/><path d="M37 64 L83 64" stroke="#ffffff" stroke-width="2.5"/><rect x="43" y="89" width="34" height="5" rx="2" fill="#0d5424"/></svg>'
},
{
 name:"Shop",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="35" y="29" width="50" height="7" rx="2" fill="#0d5424"/><path d="M29 48 L35 38 L85 38 L91 48 Z" fill="#0d5424"/><path d="M29 48 Q36.7 56 44.5 48 Q52.2 56 60 48 Q67.7 56 75.5 48 Q83.2 56 91 48 L91 52 L29 52 Z" fill="#0d5424"/><rect x="33" y="53" width="54" height="34" fill="#0d5424"/><rect x="40" y="61" width="15" height="26" fill="#ffffff"/><rect x="61" y="60" width="19" height="16" fill="#ffffff"/><rect x="28" y="87" width="64" height="5" rx="2" fill="#0d5424"/></svg>'
},
{
 name:"Accessories",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M26 44 C26 39 50 39 54 44 L66 44 C70 39 94 39 94 44 L91 56 C89 62 72 62 68 55 L63 48 L57 48 L52 55 C48 62 31 62 29 56 Z" fill="#0d5424"/><rect x="41" y="67" width="38" height="13" rx="3" fill="#0d5424"/><circle cx="60" cy="73.5" r="11.5" fill="#0d5424" stroke="#ffffff" stroke-width="2.5"/><path d="M60 67 L60 73.5 L65 76" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>'
},
{
 name:"Furniture",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="30" y="40" width="60" height="24" rx="6" fill="#0d5424"/><rect x="22" y="53" width="12" height="27" rx="4" fill="#0d5424" stroke="#ffffff" stroke-width="2"/><rect x="86" y="53" width="12" height="27" rx="4" fill="#0d5424" stroke="#ffffff" stroke-width="2"/><rect x="32" y="64" width="56" height="16" rx="3" fill="#0d5424" stroke="#ffffff" stroke-width="2"/><line x1="60" y1="41" x2="60" y2="79" stroke="#ffffff" stroke-width="2"/><rect x="32" y="81" width="6" height="8" rx="2" fill="#0d5424"/><rect x="82" y="81" width="6" height="8" rx="2" fill="#0d5424"/></svg>'
},
{
 name:"Electric Plumber",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M38 30 C30 30 25 36 27 44 L45 62 L35 72 L45 82 L55 72 L73 90 C81 92 87 87 87 79 C87 74 84 70 80 68 L74 74 L69 69 L75 63 C73 59 69 56 64 56 L46 38 C44 33 41 30 38 30 Z" fill="#0d5424"/><polygon points="68,26 44,61 60,61 52,94 79,57 62,57" fill="#0d5424" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/></svg>'
},
{
 name:"Toys Gift Art",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><circle cx="35" cy="44" r="5" fill="#0d5424"/><circle cx="53" cy="44" r="5" fill="#0d5424"/><circle cx="44" cy="52" r="10" fill="#0d5424"/><circle cx="41" cy="50" r="1.4" fill="#ffffff"/><circle cx="47" cy="50" r="1.4" fill="#ffffff"/><ellipse cx="44" cy="69" rx="12" ry="13" fill="#0d5424"/><rect x="61" y="61" width="28" height="23" rx="2" fill="#0d5424"/><rect x="59" y="55" width="32" height="6" rx="1.5" fill="#0d5424"/><line x1="75" y1="55" x2="75" y2="84" stroke="#ffffff" stroke-width="2.5"/><path d="M56 54 L76 34 L80 38 L60 58 Z" fill="#0d5424"/><path d="M77 33 C82 28 86 31 82 37 Z" fill="#0d5424"/></svg>'
},
{
 name:"Use Goods",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M44 36 L52 40 L68 40 L76 36 L82 44 L74 49 L74 56 L46 56 L46 49 L38 44 Z" fill="#0d5424"/><rect x="36" y="54" width="48" height="33" rx="3" fill="#0d5424" stroke="#ffffff" stroke-width="2"/><path d="M54 67 L60 61 L66 67 M66 74 L60 80 L54 74" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
},
{
 name:"Restaurant",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M27 38 L27 54 M23 38 L23 50 C23 53 31 53 31 50 L31 38 M27 54 L27 83" stroke="#0d5424" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M93 38 C89 38 88 47 88 55 L93 55 L93 83" stroke="#0d5424" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="60" cy="42" r="4" fill="none" stroke="#0d5424" stroke-width="3"/><path d="M37 71 C37 54 47 45 60 45 C73 45 83 54 83 71 Z" fill="#0d5424"/><rect x="33" y="73" width="54" height="5" rx="2.5" fill="#0d5424"/></svg>'
},
{
 name:"Company",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M60 22 L60 32 L70 29 L60 26" stroke="#0d5424" stroke-width="2.5" fill="#0d5424"/><rect x="44" y="32" width="32" height="56" rx="2" fill="#0d5424"/><rect x="30" y="47" width="14" height="41" rx="2" fill="#0d5424"/><rect x="76" y="43" width="14" height="45" rx="2" fill="#0d5424"/><rect x="50" y="39" width="6" height="6" fill="#ffffff"/><rect x="64" y="39" width="6" height="6" fill="#ffffff"/><rect x="50" y="50" width="6" height="6" fill="#ffffff"/><rect x="64" y="50" width="6" height="6" fill="#ffffff"/><rect x="50" y="61" width="6" height="6" fill="#ffffff"/><rect x="64" y="61" width="6" height="6" fill="#ffffff"/><rect x="55" y="74" width="10" height="14" fill="#ffffff"/></svg>'
},
{
 name:"Cosmetic",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="31" y="57" width="15" height="29" rx="2.5" fill="#0d5424"/><path d="M33 57 L33 41 C33 35 44 35 44 41 L44 57 Z" fill="#0d5424"/><rect x="52" y="49" width="17" height="37" rx="3" fill="#0d5424"/><rect x="56" y="38" width="9" height="9" rx="1.5" fill="#0d5424"/><ellipse cx="83" cy="75" rx="12" ry="10" fill="#0d5424"/><ellipse cx="83" cy="75" rx="6.5" ry="5" fill="#ffffff"/></svg>'
},
{
 name:"Cow Chicken Meat",
 svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><path d="M29 48 C29 36 46 34 55 43 C61 49 59 64 46 68 C35 71 29 60 29 48 Z" fill="#0d5424"/><ellipse cx="44" cy="52" rx="6" ry="5" fill="#ffffff"/><path d="M65 42 C71 35 83 36 85 45 C87 52 79 59 73 62 L65 70 L59 64 L67 56 C63 51 61 46 65 42 Z" fill="#0d5424"/><path d="M73 66 L87 52 L93 58 L79 72 Z" fill="#0d5424"/><line x1="76" y1="69" x2="64" y2="86" stroke="#0d5424" stroke-width="5" stroke-linecap="round"/></svg>'
}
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
 const navBadge=document.getElementById("bottomCartBadge");
 if(navBadge){navBadge.textContent=customerCart.length?String(customerCart.length):"";navBadge.classList.toggle("hidden",!customerCart.length);}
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

function getCustomerAvailablePaymentOptions(shop){
 const methods=(shop&&shop.paymentMethods)||{};
 const options=[];
 const ep=methods.easypaisa;
 options.push({
  type:"online",
  value:"Easypaisa",
  label:"EasyPaisa",
  configured:!!(ep&&ep.enabled!==false&&ep.accountName&&ep.accountNumber),
  accountName:ep&&ep.accountName?ep.accountName:"",
  accountNumber:ep&&ep.accountNumber?ep.accountNumber:""
 });
 const jc=methods.jazzcash;
 options.push({
  type:"online",
  value:"JazzCash",
  label:"JazzCash",
  configured:!!(jc&&jc.enabled!==false&&jc.accountName&&jc.accountNumber),
  accountName:jc&&jc.accountName?jc.accountName:"",
  accountNumber:jc&&jc.accountNumber?jc.accountNumber:""
 });
 const bk=methods.bank;
 options.push({
  type:"online",
  value:"Bank Account",
  label:"Bank Account"+(bk&&bk.bankName?" ("+bk.bankName+")":""),
  configured:!!(bk&&bk.enabled!==false&&(bk.accountName||bk.bankName)&&bk.accountNumber),
  accountName:bk?(bk.accountName||bk.bankName||""):"",
  accountNumber:bk&&bk.accountNumber?bk.accountNumber:""
 });
 options.push({
  type:"cod",
  value:"Cash on Delivery",
  label:"Cash on Delivery",
  configured:true
 });
 return options;
}

function addToCart(product,shop){
 if(commissionIsLocked(shop)){
  alert("This shop's Shopping Cart is locked because its 24-hour fees bill was not paid.");
  return;
 }
 customerCart.push({
  product:{
   id:product.id||"",
   name:product.name||"Item",
   price:Number(product.price)||0,
   quantity:product.quantity||"",
   image:product.image||""
  },
  shop
 });
 updateCartBadge();
 alert((product.name||"Item")+" (Rs. "+(Number(product.price)||0)+") added to your Shopping Cart!");
}

async function renderCartModalContent(){
 const box=document.getElementById("cartItemsList");
 const checkoutBtn=document.getElementById("checkoutCartBtn");
 box.innerHTML="";
 updateCartBadge();
 if(!customerCart.length){
  box.innerHTML='<p class="note" style="text-align:center;padding:20px;">Your Shopping Cart is empty.</p>';
  if(checkoutBtn)checkoutBtn.disabled=true;
  document.getElementById("cartModal").style.display="flex";
  return;
 }
 if(db){
  try{
   const uniqueShopIds=[...new Set(customerCart.map(i=>String(i.shop.id)))];
   await Promise.all(uniqueShopIds.map(async sId=>{
    const snap=await db.collection("sellers").doc(sId).get();
    if(snap.exists){
     const fresh=snap.data()||{};
     customerCart.forEach(item=>{
      if(String(item.shop.id)===sId){
       item.shop={...item.shop,...fresh,id:sId};
      }
     });
     const cached=sellers.find(s=>String(s.id)===sId);
     if(cached)Object.assign(cached,fresh);
    }
   }));
  }catch(e){console.warn("Unable to refresh shop payment methods:",e)}
 }

 const groupedByShop={};
 customerCart.forEach((item,index)=>{
  const sId=String(item.shop.id);
  if(!groupedByShop[sId])groupedByShop[sId]={shop:item.shop,entries:[]};
  groupedByShop[sId].entries.push({product:item.product,index});
 });

 let anyShopLocked=false;

 Object.keys(groupedByShop).forEach(sId=>{
  const group=groupedByShop[sId];
  const shop=group.shop;
  const locked=commissionIsLocked(shop);
  if(locked)anyShopLocked=true;

  const groupWrap=document.createElement("div");
  groupWrap.className="panel";
  groupWrap.style.marginBottom="12px";

  const shopHeader=document.createElement("div");
  shopHeader.style.cssText="font-weight:bold;font-size:14px;color:#17633d;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center";
  shopHeader.textContent="🏪 Shop Name: "+(shop.name||"Shop");
  groupWrap.appendChild(shopHeader);

  let shopSubtotal=0;
  group.entries.forEach(entry=>{
   const unitPrice=Number(entry.product.price)||0;
   shopSubtotal+=unitPrice;
   const div=document.createElement("div");div.className="item";
   div.style.background="#f7faf8";
   div.innerHTML=makeImage(entry.product.image,"📦")+'<div style="flex:1;min-width:0"><h3></h3><p class="price"></p><p class="qty"></p></div><button type="button" class="light" style="padding:5px 8px;">Remove</button>';
   div.querySelector("h3").textContent=entry.product.name||"Item";
   div.querySelector(".price").textContent="Rs. "+unitPrice;
   div.querySelector(".qty").textContent=entry.product.quantity?("Quantity: "+entry.product.quantity):"";
   div.querySelector("button").onclick=()=>{customerCart.splice(entry.index,1);updateCartBadge();renderCartModalContent();};
   groupWrap.appendChild(div);
  });

  const totalDiv=document.createElement("div");
  totalDiv.style.cssText="font-size:15px;font-weight:bold;color:#087c43;margin:8px 0;padding-top:6px;border-top:1px solid #e2eae4;";
  totalDiv.textContent="Total Bill ("+group.entries.length+" item"+(group.entries.length>1?"s":"")+"): Rs. "+shopSubtotal;
  groupWrap.appendChild(totalDiv);

  if(locked){
   const lockNotice=document.createElement("div");
   lockNotice.className="cart-shop-locked-box";
   lockNotice.textContent="🔒 Shopping Cart Locked: This shop did not pay its fees within 24 hours. Remove its items to place an order.";
   groupWrap.appendChild(lockNotice);
  }else{
   const payBox=document.createElement("div");
   payBox.className="cart-shop-payment-box";
   const lbl=document.createElement("label");
   lbl.textContent="Select Payment Method Available";
   const sel=document.createElement("select");
   const detailBox=document.createElement("div");
   detailBox.className="cart-account-detail-box";

   const options=getCustomerAvailablePaymentOptions(shop);
   options.forEach(opt=>{
    const o=document.createElement("option");
    o.value=opt.value;
    o.textContent=opt.label;
    sel.appendChild(o);
   });

   if(selectedCartPaymentMethods[sId]&&options.some(o=>o.value===selectedCartPaymentMethods[sId])){
    sel.value=selectedCartPaymentMethods[sId];
   }else{
    selectedCartPaymentMethods[sId]=options[0].value;
    sel.value=options[0].value;
   }

   if(!cartCheckoutInputs[sId]) cartCheckoutInputs[sId]={name:"", phone:"", senderName:"", ref:""};

   const renderDetails=()=>{
    const selectedOpt=options.find(o=>o.value===sel.value)||options[0];
    detailBox.innerHTML="";
    if(selectedOpt.type==="online"){
     const accInfo=document.createElement("div");
     if(selectedOpt.configured){
      accInfo.innerHTML='<strong>Send Payment To Shop:</strong><br>Account Name: <strong>'+selectedOpt.accountName+'</strong><br>Account Number: <strong style="color:#0e9f5b">'+selectedOpt.accountNumber+'</strong>';
     }else{
      accInfo.innerHTML='<strong>'+selectedOpt.label+'</strong><br><small style="color:#a15c00">Shop has not added '+selectedOpt.label+' account details yet. Ask shop in Messenger or enter your payment details below.</small>';
     }

     const senderNameLbl=document.createElement("label");
     senderNameLbl.textContent="Your Sending Account Name";
     const senderNameInp=document.createElement("input");
     senderNameInp.placeholder="Enter your name / sender name";
     senderNameInp.value=cartCheckoutInputs[sId].senderName||"";
     senderNameInp.oninput=e=>{cartCheckoutInputs[sId].senderName=e.target.value};

     const refLbl=document.createElement("label");
     refLbl.textContent="Transaction ID / Reference Number";
     const refInp=document.createElement("input");
     refInp.placeholder="Enter Transaction ID / Ref No";
     refInp.value=cartCheckoutInputs[sId].ref||"";
     refInp.oninput=e=>{cartCheckoutInputs[sId].ref=e.target.value};

     detailBox.append(accInfo, senderNameLbl, senderNameInp, refLbl, refInp);
    }else{
     const codInfo=document.createElement("div");
     codInfo.innerHTML='<strong>Cash on Delivery Selected</strong><br><small>Pay cash directly to shop/rider upon delivery.</small>';

     const nameLbl=document.createElement("label");
     nameLbl.textContent="Your Name";
     const nameInp=document.createElement("input");
     nameInp.placeholder="Enter your full name";
     nameInp.value=cartCheckoutInputs[sId].name||(currentCustomerProfile&&currentCustomerProfile.fullName?currentCustomerProfile.fullName:"");
     nameInp.oninput=e=>{cartCheckoutInputs[sId].name=e.target.value};

     const phoneLbl=document.createElement("label");
     phoneLbl.textContent="Mobile Number";
     const phoneInp=document.createElement("input");
     phoneInp.type="tel";
     phoneInp.placeholder="Enter mobile number";
     phoneInp.value=cartCheckoutInputs[sId].phone||"";
     phoneInp.oninput=e=>{cartCheckoutInputs[sId].phone=e.target.value};

     detailBox.append(codInfo, nameLbl, nameInp, phoneLbl, phoneInp);
    }
   };

   renderDetails();
   sel.onchange=()=>{
    selectedCartPaymentMethods[sId]=sel.value;
    renderDetails();
   };

   payBox.append(lbl, sel, detailBox);
   groupWrap.appendChild(payBox);
  }

  box.appendChild(groupWrap);
 });

 if(checkoutBtn)checkoutBtn.disabled=anyShopLocked;
 document.getElementById("cartModal").style.display="flex";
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
function closeShopOrderList(){
 document.getElementById("shopOrderListModal").style.display="none";
}

function renderOrderCards(orders){
 const container=document.getElementById("shopOrdersContainer");
 const titleEl=document.getElementById("shopOrderListTitle");
 if(titleEl)titleEl.textContent="Order Notifications ("+orders.length+")";
 if(!container)return;
 if(!orders.length){
  container.innerHTML='<p class="note" style="text-align:center;padding:20px;">No order notifications right now.</p>';
  return;
 }
 container.innerHTML="";
 orders.forEach((ord)=>{
  const card=document.createElement("div");
  card.className="panel";
  const dt=ord.createdAt&&ord.createdAt.toDate?ord.createdAt.toDate().toLocaleString():"Just now";

  const head=document.createElement("div");
  head.style.cssText="display:flex;justify-content:space-between;align-items:center";
  head.innerHTML='<strong>🔔 New Order Notification</strong><span class="commission-status '+(ord.status==="paid"?"":"pending")+'" style="margin:0;padding:3px 7px;font-size:11px">'+(ord.status==="paid"?"Fees Paid":"5% Fees Unpaid")+'</span>';
  card.appendChild(head);

  const custP=document.createElement("p");
  custP.className="note";
  custP.style.margin="4px 0";
  custP.textContent="Customer: "+(ord.customerName||"Customer")+" · Payment: "+(ord.paymentMethod||"Cash on Delivery");
  card.appendChild(custP);

  if(ord.customerAddress){
   const addrP=document.createElement("p");
   addrP.className="note";
   addrP.style.margin="2px 0";
   addrP.textContent="Address: "+ord.customerAddress;
   card.appendChild(addrP);
  }

  /* SHOW EXACT ORDERED ITEMS WITH PRODUCT PICTURE, NAME, QUANTITY & PRICE */
  const itemsList=Array.isArray(ord.items)?ord.items:[];
  if(itemsList.length){
   const itemsWrap=document.createElement("div");
   itemsWrap.style.margin="6px 0";
   itemsList.forEach(it=>{
    const row=document.createElement("div");
    row.className="order-item-row";
    row.innerHTML=makeSmallOrderThumb(it.image||"","📦")+'<div style="flex:1;min-width:0"><strong style="display:block;font-size:13px;color:#202820;overflow-wrap:anywhere"></strong><span class="qty-line" style="display:block;font-size:11px;color:#59665d"></span><small style="display:block;color:#087c43;font-weight:bold;font-size:13px;margin-top:2px"></small></div>';
    row.querySelector("strong").textContent=it.name||"Item";
    row.querySelector(".qty-line").textContent=it.quantity?("Quantity: "+it.quantity):"";
    row.querySelector("small").textContent="Price: Rs. "+(Number(it.price)||0);
    itemsWrap.appendChild(row);
   });
   card.appendChild(itemsWrap);
  }

  const billP=document.createElement("p");
  billP.style.cssText="margin:6px 0 4px;font-size:13px";
  billP.innerHTML='Total Bill: <strong>Rs. '+commissionMoney(ord.orderAmount)+'</strong> · 5% Fees: <strong style="color:#b42318">Rs. '+commissionMoney(ord.commissionAmount)+'</strong>';
  card.appendChild(billP);

  if(ord.paymentDetails){
   const payDet=document.createElement("p");
   payDet.className="note";
   payDet.style.margin="2px 0";
   payDet.textContent=ord.paymentDetails;
   card.appendChild(payDet);
  }

  const actionDiv=document.createElement("div");
  if(ord.accepted){
   actionDiv.style.marginTop="6px";
   actionDiv.innerHTML='<span class="commission-status" style="background:#e2f1e7;color:#17633d;display:inline-block;margin:0;">✅ Order Accepted &amp; Confirmed</span>';
  }else{
   actionDiv.style.marginTop="8px";
   const accBtn=document.createElement("button");
   accBtn.type="button";
   accBtn.className="green";
   accBtn.style.cssText="padding:6px 14px;font-size:12px;";
   accBtn.textContent="Accept (✅)";
   accBtn.onclick=()=>acceptShopOrder(ord.id,ord.customerId,ord.shopId);
   actionDiv.appendChild(accBtn);
  }
  card.appendChild(actionDiv);

  const timeEl=document.createElement("small");
  timeEl.className="note";
  timeEl.style.cssText="display:block;margin-top:4px;";
  timeEl.textContent=dt;
  card.appendChild(timeEl);

  container.appendChild(card);
 });
}

function filterShopOrdersList(){
 const q=(document.getElementById("orderSearchInput").value||"").trim().toLowerCase();
 if(!q){renderOrderCards(allShopOrdersCache);return;}
 const filtered=allShopOrdersCache.filter(ord=>
  (ord.customerName||"").toLowerCase().includes(q)||
  (ord.paymentMethod||"").toLowerCase().includes(q)||
  (ord.paymentDetails||"").toLowerCase().includes(q)||
  (ord.status||"").toLowerCase().includes(q)||
  (Array.isArray(ord.items)&&ord.items.some(it=>(it.name||"").toLowerCase().includes(q)))||
  String(ord.orderAmount||"").includes(q)
 );
 renderOrderCards(filtered);
}

async function renderShopOrdersList(){
 const container=document.getElementById("shopOrdersContainer");
 const countBadge=document.getElementById("shopOrderListCount");
 if(!container)return;
 if(!currentSellerId||!sellerDb){
  allShopOrdersCache=[];
  if(countBadge)countBadge.textContent="(0)";
  container.innerHTML='<p class="note" style="text-align:center;padding:20px;">No order notifications yet.</p>';
  return;
 }
 container.innerHTML='<p class="note" style="text-align:center;padding:20px;">Loading notifications...</p>';
 try{
  const shopObj=sellers.find(s=>String(s.id)===String(currentSellerId))||{};
  const ownerId=String(shopObj.ownerUid||shopObj.uid||"");
  const idsToMatch=[...new Set([String(currentSellerId),ownerId].filter(Boolean))];
  const orderMap=new Map();
  await Promise.all(idsToMatch.map(async idVal=>{
   const snap=await sellerDb.collection("shopCommissionOrders").where("shopId","==",idVal).get();
   snap.docs.forEach(d=>orderMap.set(d.id,{id:d.id,...(d.data()||{})}));
  }));
  const orders=Array.from(orderMap.values()).sort((a,b)=>(b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():0)-(a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():0));
  allShopOrdersCache=orders;
  if(countBadge)countBadge.textContent="("+orders.length+")";
  renderOrderCards(orders);
 }catch(err){
  console.error("Order list load error:",err);
  container.innerHTML='<p class="note" style="text-align:center;padding:20px;">Unable to load notifications right now.</p>';
 }
}

async function acceptShopOrder(orderId, customerId, shopId){
 if(!sellerDb || !currentSellerId) return;
 try {
  await sellerDb.collection("shopCommissionOrders").doc(orderId).set({
   accepted: true,
   acceptedAt: firebase.firestore.FieldValue.serverTimestamp()
  }, {merge: true});

  const conversationId = String(shopId) + "_" + String(customerId);
  const convRef = sellerDb.collection("conversations").doc(conversationId);
  const shopShop = sellers.find(s => String(s.id) === String(shopId)) || {};
  const shopName = shopShop.name || "Shop";
  const sellerSenderId = String(shopShop.ownerUid || shopShop.uid || shopId);

  const convSnap = await convRef.get();
  if(!convSnap.exists){
   await convRef.set({
    customerId: String(customerId),
    sellerId: String(shopId),
    sellerOwnerUid: sellerSenderId,
    customerName: "Customer",
    sellerName: shopName,
    lastMessage: "✅ Order Accepted & Confirmed by Shop!",
    lastMessageAt: firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    blockedBy: [],
    deletedFor: [],
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
   }, {merge: true});
  }

  const msgRef = convRef.collection("messages").doc();
  await msgRef.set({
   senderId: sellerSenderId,
   senderName: shopName,
   type: "text",
   text: "✅ Order Accepted & Confirmed by Shop! Your order is being processed.",
   createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  await convRef.set({
   lastMessage: "✅ Order Accepted & Confirmed by Shop!",
   lastMessageAt: firebase.firestore.FieldValue.serverTimestamp(),
   updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
   deletedFor: firebase.firestore.FieldValue.arrayRemove(String(customerId), sellerSenderId, String(shopId))
  }, {merge: true});

  alert("Order accepted and confirmation sent to customer messenger!");
  renderShopOrdersList();
 } catch(err){
  showError("Unable to accept order", err);
 }
}

function openShopWallet(){
 document.getElementById("shopWalletModal").style.display="flex";
 refreshCommissionAccount();
}
function closeShopWallet(){
 document.getElementById("shopWalletModal").style.display="none";
}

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

async function checkoutCart(){
 if(!customerCart.length){alert("Cart is empty.");return;}
 const ready=await ensureCustomerReadyForAction("cart",null);
 if(!ready)return;
 const customer=auth&&auth.currentUser;
 if(!customer){alert("Please sign in to your customer account to place order.");return;}
 if(!db){alert("Database unavailable.");return;}

 const confirmCheckout = await showCustomConfirm("Do you want to send your order to the shop(s)?");
 if(!confirmCheckout) return;

 try{
  const shopOrders = {};
  customerCart.forEach(item => {
   const sId = String(item.shop.id);
   if(!shopOrders[sId]) shopOrders[sId] = { shop: item.shop, products: [] };
   shopOrders[sId].products.push(item.product);
  });

  const defaultCustName = currentCustomerProfile && currentCustomerProfile.fullName ? currentCustomerProfile.fullName : (customer.displayName || "Customer");
  const custAddress = currentCustomerProfile ? (currentCustomerProfile.houseNumber + ", " + currentCustomerProfile.area + ", " + currentCustomerProfile.city) : "Address not set";

  for(const sId in shopOrders){
   const shopData = shopOrders[sId].shop;
   const freshShopSnap = await db.collection("sellers").doc(sId).get();
   const freshShopData = freshShopSnap.exists ? {...shopData, ...(freshShopSnap.data()||{})} : shopData;

   if(commissionIsLocked(freshShopData))throw new Error((freshShopData.name||"This shop")+" is locked because its 24-hour fees bill expired.");

   const availableMethods = getCustomerAvailablePaymentOptions(freshShopData);
   const chosenPayment = selectedCartPaymentMethods[sId] && availableMethods.some(m=>m.value===selectedCartPaymentMethods[sId])
    ? selectedCartPaymentMethods[sId]
    : "Cash on Delivery";

   const shopInput = cartCheckoutInputs[sId] || {};
   let paymentDetailsText = "";
   let finalCustName = defaultCustName;

   if(chosenPayment==="Cash on Delivery"){
    if(shopInput.name) finalCustName = shopInput.name;
    paymentDetailsText = "Customer Phone: " + (shopInput.phone || "Not provided");
   }else{
    paymentDetailsText = "Sender Name: " + (shopInput.senderName || "Not provided") + " | Ref/TxID: " + (shopInput.ref || "Not provided");
   }

   const prods = shopOrders[sId].products;
   let orderTotal = 0;
   const serializedItems = [];
   let summaryText = "🔔 NEW ORDER NOTIFICATION\n\n";
   summaryText += "👤 Customer: " + finalCustName + "\n";
   summaryText += "📍 Address: " + custAddress + "\n";
   summaryText += "💳 Payment Method: " + chosenPayment + "\n";
   if(paymentDetailsText) summaryText += "📋 " + paymentDetailsText + "\n";
   summaryText += "🛒 Order Items:\n";
   prods.forEach((p, idx) => {
    const priceVal = Number(p.price) || 0;
    orderTotal += priceVal;
    const qtyLabel = p.quantity ? " (" + p.quantity + ")" : "";
    summaryText += (idx + 1) + ". " + (p.name || "Item") + qtyLabel + " - Rs. " + priceVal + "\n";
    serializedItems.push({
     id: String(p.id || ""),
     name: String(p.name || "Item"),
     price: priceVal,
     quantity: String(p.quantity || ""),
     image: safeImage(p.image) ? p.image : ""
    });
   });
   summaryText += "\n💰 Total Bill: Rs. " + orderTotal;

   const sellerOwnerId = String(freshShopData.ownerUid || freshShopData.uid || sId);
   const commissionToken=freshShopData.commissionToken||makeCommissionToken(sId);
   const commissionAmount=commissionMoney(orderTotal*0.05);
   const commissionOrderRef=db.collection("shopCommissionOrders").doc();
   const shopCommissionRef=db.collection("sellers").doc(sId);

   const oldBalance=commissionMoney(freshShopData.commissionBalance);
   const oldTotalOrders=Math.max(0,Number(freshShopData.totalOrders)||0);
   const oldTotalCommission=commissionMoney(freshShopData.totalCommissionEarned);
   const nextBalance=commissionMoney(oldBalance+commissionAmount);

   const hasExistingTimer=oldBalance>0&&freshShopData.commissionDueAt;
   const firstOrderTs=hasExistingTimer?(freshShopData.firstOrderAt||firebase.firestore.FieldValue.serverTimestamp()):(nextBalance>0?firebase.firestore.FieldValue.serverTimestamp():null);
   const nextDue=nextBalance>0?(hasExistingTimer?commissionDueDate({dueAt:freshShopData.commissionDueAt}):new Date(Date.now()+24*60*60*1000)):null;

   await commissionOrderRef.set({
    shopId:sId,
    ownerUid:sellerOwnerId,
    token:commissionToken,
    customerId:customer.uid,
    customerName:finalCustName,
    customerAddress:custAddress,
    paymentMethod:chosenPayment,
    paymentDetails:paymentDetailsText,
    items:serializedItems,
    orderAmount:commissionMoney(orderTotal),
    commissionRate:5,
    commissionAmount,
    status:nextBalance===0?"paid":"unpaid",
    accepted:false,
    createdAt:firebase.firestore.FieldValue.serverTimestamp(),
    dueAt:nextDue
   });

   try{
    await shopCommissionRef.set({
     commissionToken,
     totalOrders:oldTotalOrders+1,
     totalCommissionEarned:commissionMoney(oldTotalCommission+commissionAmount),
     commissionBalance:nextBalance,
     firstOrderAt:firstOrderTs,
     commissionDueAt:nextDue,
     commissionLocked:false,
     lastOrderNotification:{
      orderAmount:commissionMoney(orderTotal),
      commissionAmount,
      unpaidBalance:nextBalance,
      paymentMethod:chosenPayment,
      createdAt:Date.now()
     },
     commissionUpdatedAt:firebase.firestore.FieldValue.serverTimestamp()
    }, {merge:true});
   }catch(permErr){
    console.warn("Direct shop fees update restricted by rules, syncing via order record:",permErr);
   }

   const conversationId = sId + "_" + customer.uid;
   const convRef = db.collection("conversations").doc(conversationId);
   const convSnap = await convRef.get();

   if(!convSnap.exists){
    await convRef.set({
     customerId: customer.uid,
     sellerId: sId,
     sellerOwnerUid: sellerOwnerId,
     customerName: finalCustName,
     sellerName: freshShopData.name || "Shop",
     lastMessage: "🔔 Order Notification: Rs. " + orderTotal + " (" + chosenPayment + ")",
     lastMessageAt: firebase.firestore.FieldValue.serverTimestamp(),
     updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
     blockedBy: [],
     deletedFor: [],
     createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }, {merge:true});
   }

   const msgRef = convRef.collection("messages").doc();
   await msgRef.set({
    senderId: customer.uid,
    senderName: finalCustName,
    type: "order_notification",
    isOrderNotification: true,
    dismissedByShop: false,
    items: serializedItems,
    orderAmount: commissionMoney(orderTotal),
    text: summaryText,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
   });

   await convRef.set({
    sellerId: sId,
    sellerOwnerUid: sellerOwnerId,
    customerId: customer.uid,
    customerName: finalCustName,
    sellerName: freshShopData.name || "Shop",
    lastMessage: "🔔 Order Notification: Rs. " + orderTotal + " (" + chosenPayment + ")",
    lastMessageAt: firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    deletedFor: firebase.firestore.FieldValue.arrayRemove(customer.uid, sellerOwnerId, sId)
   }, {merge:true});
  }

  alert("Order notification sent to shop messenger & order notifications!");
  customerCart = [];
  selectedCartPaymentMethods = {};
  cartCheckoutInputs = {};
  updateCartBadge();
  closeCartModal();
  openCustomerInbox();
 }catch(error){
  showError("Order placement failed", error);
 }
}

/* FOLLOW SYSTEM */
async function ensureFollowerAuth(){
 if(!auth)throw new Error("Customer Authentication is unavailable.");
 if(auth.currentUser)return auth.currentUser;
 throw new Error("Please sign in to your customer account before following a shop.");
}
function followerRef(sellerId,followerId){
 if(!db)throw new Error("Customer database is unavailable.");
 return db.collection("followers").doc(String(sellerId)+"_"+String(followerId));
}
async function getFollowerCount(sellerId){
 if(!db)throw new Error("Customer database is unavailable.");
 const snapshot=await db.collection("followers").where("sellerId","==",String(sellerId)).get();
 return snapshot.size;
}
async function refreshCustomerFollow(sellerId,button,countElement){
 try{
  const count=await getFollowerCount(sellerId);
  if(countElement)countElement.textContent="Followers: "+count;
  const user=auth&&auth.currentUser;
  const shop=sellers.find(s=>String(s.id)===String(sellerId));
  const isOwnShop=user&&shop&&isOwnedByUser(shop,user.uid);
  if(user&&!isOwnShop){
   const doc=await followerRef(sellerId,user.uid).get();
   if(button){button.textContent=doc.exists?"Following ✓":"Follow";button.classList.toggle("followed",doc.exists)}
  }else if(button){button.textContent=isOwnShop?"Your Shop":"Follow";button.classList.remove("followed");button.disabled=!!isOwnShop}
 }catch(error){
  console.error("Unable to load follower information:",error);
  if(countElement)countElement.textContent="Followers unavailable";
  if(button){button.disabled=false;button.textContent="Follow"}
 }
}
async function toggleFollow(sellerId,button,countElement){
 if(!sellerId||!button)return;
 const originalText=button.textContent;button.disabled=true;button.textContent="Please wait...";
 try{
  const user=await ensureFollowerAuth();
  const shop=sellers.find(s=>String(s.id)===String(sellerId));
  if(shop&&isOwnedByUser(shop,user.uid)){alert("You cannot follow your own shop.");return}
  const ref=followerRef(sellerId,user.uid);
  const existing=await ref.get();
  if(existing.exists)await ref.delete();
  else await ref.set({sellerId:String(sellerId),uid:user.uid,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
  await refreshCustomerFollow(sellerId,button,countElement);
 }catch(error){showError("Unable to update Follow",error);button.textContent=originalText}
 finally{button.disabled=false}
}
async function refreshOwnerFollowers(){
 if(!currentSellerId)return;
 const button=document.getElementById("ownerFollow");button.textContent="Loading...";
 try{const count=await getFollowerCount(currentSellerId);button.textContent="Followers: "+count}
 catch(error){console.error("Unable to load followers:",error);button.textContent="Followers unavailable"}
}
function watchOwnerFollowers(){
 if(followCountUnsubscribe){followCountUnsubscribe();followCountUnsubscribe=null}
 if(!db||!currentSellerId)return;
 const button=document.getElementById("ownerFollow");button.textContent="Followers: ...";
 followCountUnsubscribe=db.collection("followers").where("sellerId","==",String(currentSellerId)).onSnapshot(snapshot=>{
  button.textContent="Followers: "+snapshot.size;
 },error=>{console.error("Follower count listener error:",error);button.textContent="Followers unavailable"});
}

/* IMAGE PREVIEW */
document.getElementById("profileImageFile").addEventListener("change",async function(){
 const preview=document.getElementById("profileImagePreview");selectedProfileImage="";
 if(!this.files||!this.files[0]){preview.classList.add("hidden");return}
 try{selectedProfileImage=await compressImage(this.files[0]);preview.src=selectedProfileImage;preview.classList.remove("hidden")}
 catch(error){this.value="";preview.classList.add("hidden");alert(error.message)}
});
document.getElementById("productImageFile").addEventListener("change",async function(){
 const preview=document.getElementById("productImagePreview");selectedProductImage="";
 if(!this.files||!this.files[0]){preview.classList.add("hidden");return}
 try{selectedProductImage=await compressImage(this.files[0]);preview.src=selectedProductImage;preview.classList.remove("hidden")}
 catch(error){this.value="";preview.classList.add("hidden");alert(error.message)}
});

/* PUBLIC SELLER LISTING */
async function loadAllSellers(){
 if(!db){
  sellers=[];
  document.getElementById("sellerList").innerHTML='<div class="panel">Online shops are temporarily unavailable. Please check your internet connection and try again.</div>';
  return [];
 }
 const [snapshot,productSnapshot]=await Promise.all([
  db.collection("sellers").get(),
  db.collection("products").get()
 ]);
 const allProducts=productSnapshot.docs.map(p=>({id:p.id,...p.data()}));
 const publicResults=[];
 const ownerSeen=new Set();

 for(const doc of snapshot.docs){
  const data=doc.data()||{};
  const ownerKey=String(data.ownerUid||data.uid||doc.id);
  if(ownerSeen.has(ownerKey))continue;
  ownerSeen.add(ownerKey);
  const products=allProducts.filter(p=>String(p.sellerId||"")===String(doc.id));
  publicResults.push({
   id:doc.id,firebaseUid:ownerKey,
   ownerUid:ownerKey,
   category:data.category||"",name:data.name||"",bio:data.bio||"",
   dp:data.dp||"",offer:data.offer||"",products,
   paymentMethods:data.paymentMethods||{easypaisa:null,jazzcash:null,bank:null,cod:true},
   commissionToken:data.commissionToken||makeCommissionToken(doc.id),
   commissionBalance:commissionMoney(data.commissionBalance),
   commissionDueAt:data.commissionDueAt||null,commissionLocked:!!data.commissionLocked
  });
 }
 const owner=sellerAuth&&sellerAuth.currentUser;
 if(owner){
  const ownerShops=getMyShops(owner.uid);
  ownerShops.forEach(shop=>{
   const index=publicResults.findIndex(item=>String(item.id)===String(shop.id));
   if(index>=0)publicResults[index]={...publicResults[index],...shop};
   else if(!ownerSeen.has(String(owner.uid)))publicResults.push(shop);
  });
 }
 sellers=publicResults;
 if(activeCategory)renderSellerList(document.getElementById("sellerSearch").value||"");
 return sellers;
}

/* CUSTOMER GOOGLE AND FACEBOOK LOGIN */
async function customerLogin(provider){
 const message=document.getElementById("customerLoginMessage");
 const googleButton=document.getElementById("customerGoogleButton");
 const facebookButton=document.getElementById("customerFacebookButton");
 if(!auth||!firebaseReady){message.textContent="Login service is unavailable. Please check your Firebase setup and internet connection.";return}
 googleButton.disabled=true;facebookButton.disabled=true;message.textContent="Opening "+provider+" sign-in...";
 try{
  await persistenceReady;
  let result;
  const mobileBrowser=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const chosenProvider=provider==="Google"?googleProvider:provider==="Facebook"?facebookProvider:null;
  if(!chosenProvider)throw new Error("Please choose Google or Facebook.");
  if(mobileBrowser){
    sessionStorage.setItem("drb_customer_login_provider",provider);
    await auth.signInWithRedirect(chosenProvider);
    return;
  }
  result=await auth.signInWithPopup(chosenProvider);
  if(!result||!result.user)throw new Error("Login was not completed. Please try again.");
  await routeCustomerUser(result.user);
 }catch(error){
  console.error("Customer "+provider+" login error:",error);
  message.textContent=provider+" login failed: "+(error.message||"Please try again.");
 }finally{googleButton.disabled=false;facebookButton.disabled=false}
}

/* SELLER LOGIN */
async function demoLogin(provider){
 const message=document.getElementById("loginMessage");
 const buttons=document.querySelectorAll("#login .loginbtn");

 try{
  if(!sellerAuth||!firebaseReady){
   message.textContent="Seller login service is unavailable. Please check the Firebase connection and try again.";
   return;
  }

  buttons.forEach(button=>button.disabled=true);
  await sellerPersistenceReady;

  const requestedProviderId=provider==="Google"?"google.com":
   provider==="Facebook"?"facebook.com":"";

  if(!requestedProviderId){
   throw new Error("Please choose Google or Facebook.");
  }

  const existingUser=await waitForSellerAuthState();

  if(existingUser&&!existingUser.isAnonymous){
   const hasRequestedProvider=(existingUser.providerData||[])
    .some(info=>info&&info.providerId===requestedProviderId);

   if(hasRequestedProvider){
    await handleSignedInUser(existingUser);
    return;
   }

   message.textContent="Switching to "+provider+" seller account...";
   await sellerAuth.signOut();
  }

  message.textContent="Opening "+provider+" seller sign-in...";
  let result;

  const mobileBrowser=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  if(provider==="Google"){
   if(mobileBrowser){sessionStorage.setItem("drb_seller_login_provider",provider);await sellerAuth.signInWithRedirect(sellerGoogleProvider);return;}
   result=await sellerAuth.signInWithPopup(sellerGoogleProvider);
  }else if(provider==="Facebook"){
   if(mobileBrowser){sessionStorage.setItem("drb_seller_login_provider",provider);await sellerAuth.signInWithRedirect(sellerFacebookProvider);return;}
   result=await sellerAuth.signInWithPopup(sellerFacebookProvider);
  }

  if(result&&result.user){
   await handleSignedInUser(result.user);
  }else{
   throw new Error("Login was not completed. Please try again.");
  }

 }catch(error){
  console.error("Seller "+provider+" login error:",error);
  let messageText=error.message||"Please try again.";
  if(error.code==="auth/account-exists-with-different-credential")messageText="This email is already registered with another sign-in method. Sign in using that method first.";
  else if(error.code==="auth/unauthorized-domain")messageText="This website domain is not authorized in Firebase Authentication.";
  else if(error.code==="auth/operation-not-allowed")messageText="Facebook sign-in is not enabled correctly in Firebase Authentication.";
  else if(error.code==="auth/popup-blocked")messageText="The sign-in popup was blocked. Allow popups and try again.";
  else if(error.code==="permission-denied")messageText="Firebase Rules are blocking access to your shop. Update the seller ownership rules.";
  message.textContent="Seller login failed: "+messageText;
 }finally{
  buttons.forEach(button=>button.disabled=false);
 }
}

async function handleSignedInUser(user){
 if(!user||user.isAnonymous)return;
 if(!sellerDb)throw new Error("Seller database is unavailable.");
 currentSellerId=null;

 const owned=await loadMyShops(user.uid);

 if(owned.length){
  const lastShopId=getLastShop(user.uid);
  const selectedShop=owned.find(shop=>String(shop.id)===String(lastShopId))||owned[0];
  currentSellerId=selectedShop.id;
  rememberLastShop(user.uid,selectedShop.id);
  creatingNewShop=false;sellerRegistrationPending=false;
  showDashboard();
  return;
 }

 if(sellerRegistrationPending){
  currentSellerId=null;creatingNewShop=true;editingProfile=false;
  document.getElementById("regCategory").value=activeCategory;
  document.getElementById("registrationHeading").textContent="Shop Registration";
  document.getElementById("regMessage").textContent="Login successful. Complete your shop registration.";
  sellerRegistrationPending=false;showSection("registration");return;
 }

 creatingNewShop=false;
 currentSellerId=null;resetRegistration();
 document.getElementById("registrationHeading").textContent="Shop Registration";
 document.getElementById("regMessage").textContent="Login successful. Complete your shop registration.";
 showSection("registration");
}

/* RESTORE CUSTOMER SESSION WITHOUT BLOCKING STARTUP */
if(auth){
 auth.onAuthStateChanged(async function(user){
  try{await persistenceReady}catch(error){console.error("Customer login persistence check failed:",error)}
  authReady=true;
  if(!initialAuthResolved){
   initialAuthResolved=true;
   activeSeller=null;
   if(user){
    await routeCustomerUser(user);
   }
   updateRoleUI();
   return;
  }
  if(user){
   activeSeller=null;
   await routeCustomerUser(user);
  }else{
   activeSeller=null;currentCustomerProfile=null;customerRouteUid=null;customerRoutePromise=null;
   updateRoleUI();
  }
 });
}else{
 initialAuthResolved=true;
 updateRoleUI();
}

/* CATEGORY DISPLAY (real HD category photos) */
function renderCategories(){
 const box=document.getElementById("categories");box.innerHTML="";
 categories.forEach(function(c){
  const b=document.createElement("button");b.type="button";b.className="category";
  const pic=document.createElement("div");pic.className="catpic";
  if(c.image){const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt=c.name+" category photo";img.src=c.image;img.onerror=()=>{img.onerror=null;img.src="https://placehold.co/900x600/eaf4ee/146c43?text="+encodeURIComponent(c.name)};pic.appendChild(img)}else pic.innerHTML=c.svg;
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
document.getElementById("sellerSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();runSearch()}});

async function startCategoryRegistration(){
 closeSettings();resetRegistration();
 creatingNewShop=true;currentSellerId=null;editingProfile=false;sellerRegistrationPending=true;
 document.getElementById("regCategory").value=activeCategory;
 document.getElementById("registrationHeading").textContent="Shop Registration";
 document.getElementById("loginMessage").textContent="Choose Google or Facebook to continue with your shop registration.";
 showSection("login");
}

/* RENDER PUBLIC SELLER LIST */
function renderSellerList(query){
 const term=(query||"").trim().toLowerCase();
 const found=sellers.filter(s=>!commissionIsLocked(s)&&s.category===activeCategory&&(!term||
  (s.name||"").toLowerCase().includes(term)||(s.bio||"").toLowerCase().includes(term)||
  (s.products||[]).some(p=>(p.name||"").toLowerCase().includes(term))));
 const box=document.getElementById("sellerList");box.innerHTML="";
 if(!found.length){box.innerHTML='<div class="panel">No matching shops or products found in this folder.</div>';return}
 found.forEach(s=>{
  const el=document.createElement("div");el.className="item";
  el.innerHTML=makeImage(s.dp,"🏪")+'<div style="min-width:0;flex:1"><h3></h3><p></p><p></p><button type="button" class="green">View Profile</button></div>';
  el.querySelector("h3").textContent=s.name;
  el.querySelectorAll("p")[0].textContent="Folder: "+s.category;
  el.querySelectorAll("p")[1].textContent=(s.bio||"").slice(0,75)+(s.bio&&s.bio.length>75?"…":"");
  el.querySelector("button").onclick=()=>showSeller(s.id);
  box.appendChild(el);
 });
}
function showSeller(id){
 activeSeller=sellers.find(s=>String(s.id)===String(id));if(!activeSeller)return;
 if(commissionIsLocked(activeSeller)){alert("This shop's Shopping Cart and Messenger are locked because its 24-hour fees payment is overdue.");return;}
 const s=activeSeller;const d=document.getElementById("sellerDetail");d.innerHTML="";
 const card=document.createElement("div");card.className="panel profile-card";
 card.innerHTML='<div class="profile-top"><div id="customerPhoto"></div><div class="profile-info"><h2 id="customerName"></h2><p id="customerCategory"></p></div></div><button id="customerBio" class="bio-toggle" type="button"></button><div id="customerOffer" class="offer-text hidden"></div><div class="profile-actions"><button type="button" id="followBtn" class="light">Follow</button><div id="customerFollowerCount" class="follow-count">Followers: Loading...</div><button type="button" class="light iconbtn" aria-label="Share" onclick="shareCurrentSeller()">↗</button><button type="button" class="green iconbtn" aria-label="Messenger" onclick="messageSeller()">💬</button><button type="button" class="light iconbtn" onclick="secretDeleteShopByHeart(\'4014ars515\', \''+s.id+'\')" title="Secret Delete" style="font-size:16px;">❤️</button></div>';
 d.appendChild(card);

 const custPhotoHtml = safeImage(s.dp)?
  '<img class="profile-photo" src="'+s.dp+'" alt="Business profile" onclick="openProfileLightbox(\''+s.dp.replace(/'/g, "\\'")+'\', \''+(s.offer||'').replace(/'/g, "\\'")+'\', \''+(s.name||'').replace(/'/g, "\\'")+'\')" style="cursor:pointer;" title="Tap to view full screen offer">':
  '<div class="profile-placeholder" onclick="openProfileLightbox(\'\', \''+(s.offer||'').replace(/'/g, "\\'")+'\', \''+(s.name||'').replace(/'/g, "\\'")+'\')">🏪</div>';

 document.getElementById("customerPhoto").innerHTML = custPhotoHtml;

 document.getElementById("customerName").textContent=s.name||"";
 document.getElementById("customerCategory").textContent=s.category||"";
 const bio=document.getElementById("customerBio");bio.dataset.expanded="false";
 bio.textContent=(s.bio||"").slice(0,100)+(s.bio&&s.bio.length>100?"…":"");
 bio.onclick=()=>{const full=bio.dataset.expanded!=="true";bio.dataset.expanded=String(full);bio.textContent=full?(s.bio||""):(s.bio||"").slice(0,100)+(s.bio&&s.bio.length>100?"…":"")};
 const offer=document.getElementById("customerOffer");
 if(s.offer){offer.textContent="🎉 Offer: "+s.offer;offer.classList.remove("hidden")}

 const fb=document.getElementById("followBtn");const countBox=document.getElementById("customerFollowerCount");
 fb.onclick=()=>toggleFollow(s.id,fb,countBox);
 refreshCustomerFollow(s.id,fb,countBox);renderCustomerProducts(s);showSection("detail");
}
function renderCustomerProducts(s){
 const box=document.getElementById("productList");box.innerHTML="";
 if(commissionIsLocked(s)){box.innerHTML='<div class="panel">🔒 Shopping Cart &amp; Messenger Locked: This shop did not pay its 5% fees within 24 hours.</div>';return;}
 if(!s.products||!s.products.length)return;
 s.products.forEach(p=>{
  const row=document.createElement("div");row.className="item";
  row.innerHTML=makeImage(p.image,"📦")+'<div style="flex:1;min-width:0"><h3></h3><p class="price"></p><p class="qty"></p></div><button type="button" class="green" style="font-size:12px;padding:7px 10px;">Add to Cart</button>';
  row.querySelector("h3").textContent=p.name||"";
  row.querySelector(".price").textContent="Rs. "+(Number(p.price)||0);
  row.querySelector(".qty").textContent="Quantity: "+(p.quantity||"Not specified");
  row.querySelector("button").onclick=()=>addToCart(p,s);
  box.appendChild(row);
 });
}

/* FIRESTORE MESSENGER */
function messengerDbForRole(role){
 if(role==="seller")return sellerDb;
 if(role==="customer")return db;
 return null;
}
function messengerUserName(role){
 if(role==="seller"){
  const shop=sellers.find(s=>String(s.id)===String(currentSellerId));
  return shop&&shop.name?shop.name:"Business";
 }
 return currentCustomerProfile&&currentCustomerProfile.fullName
  ?currentCustomerProfile.fullName
  :(auth&&auth.currentUser&&auth.currentUser.displayName?auth.currentUser.displayName:"Customer");
}
function getActiveSellerMatchIds(){
 const ids=new Set();
 if(currentSellerId)ids.add(String(currentSellerId));
 if(sellerAuth&&sellerAuth.currentUser&&sellerAuth.currentUser.uid)ids.add(String(sellerAuth.currentUser.uid));
 const shop=sellers.find(s=>String(s.id)===String(currentSellerId));
 if(shop){
  if(shop.id)ids.add(String(shop.id));
  if(shop.ownerUid)ids.add(String(shop.ownerUid));
  if(shop.uid)ids.add(String(shop.uid));
 }
 return Array.from(ids).filter(Boolean);
}
function stopMessengerListener(){
 if(messengerMessagesUnsubscribe){messengerMessagesUnsubscribe();messengerMessagesUnsubscribe=null}
}
function clearMessengerView(){
 stopMessengerListener();
 messengerConversationRef=null;
 messengerCurrentConversation=null;
 messengerCurrentUser=null;
 messengerCurrentRole="";
 messengerInboxMode=false;
 messengerSelectedImage="";
 allConversationsList=[];
 document.getElementById("messengerMessages").innerHTML="";
 document.getElementById("messengerInbox").innerHTML="";
 document.getElementById("messengerInbox").classList.add("hidden");
 document.getElementById("messengerInboxTools").classList.add("hidden");
 document.getElementById("messengerConversationTools").classList.add("hidden");
 document.getElementById("messengerExtra").classList.add("hidden");
 document.getElementById("messengerStatus").textContent="";
 document.getElementById("chatText").value="";
 document.getElementById("chatPicture").value="";
 document.getElementById("chatPicturePreviewContainer").classList.add("hidden");
}
function openMessengerModal(){
 document.getElementById("messengerModal").style.display="flex";
}
function openMessengerInbox(){
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user){alert("Please sign in to your seller account first.");return}
 if(!currentSellerId){alert("Your shop profile is not selected.");return}
 const currentShop=sellers.find(x=>String(x.id)===String(currentSellerId));
 if(currentShop&&commissionIsLocked(currentShop)){alert("🔒 Messenger Locked: Pay your Token ID bill in Wallet to unlock Messenger.");return;}
 clearMessengerView();
 messengerCurrentRole="seller";
 messengerCurrentUser=user;
 messengerInboxMode=true;
 document.getElementById("messengerTitle").textContent="Business Messenger";
 document.getElementById("messengerName").textContent="Customer conversations";
 document.getElementById("messengerBack").classList.add("hidden");
 document.getElementById("messengerInboxTools").classList.remove("hidden");
 document.getElementById("messengerInbox").classList.remove("hidden");
 document.getElementById("messengerMessages").classList.add("hidden");
 document.getElementById("messengerStatus").textContent="Loading conversations...";
 openMessengerModal();
 loadMessengerInbox();
}

async function openDirectSellerMessenger(s){
 if(!s){alert("Profile not found.");return}
 if(commissionIsLocked(s)){alert("🔒 Messenger Locked: This shop's Messenger is locked because its 24-hour fees bill was not paid.");return;}
 const user=auth&&auth.currentUser;
 if(!user){alert("Please sign in to your customer account first.");return}
 if(!db){alert("Messenger database is unavailable.");return}
 try{
  clearMessengerView();
  messengerCurrentRole="customer";
  messengerCurrentUser=user;
  messengerInboxMode=false;
  document.getElementById("messengerTitle").textContent="Messenger";
  document.getElementById("messengerName").textContent=s.name||"Business";
  document.getElementById("messengerBack").classList.remove("hidden");
  document.getElementById("messengerMessages").classList.remove("hidden");
  document.getElementById("messengerExtra").classList.remove("hidden");
  openMessengerModal();
  document.getElementById("messengerStatus").textContent="Connecting...";
  await openCustomerConversation(s);
 }catch(error){
  showError("Unable to open Messenger",error);
 }
}

async function messageSeller(){
 const s=activeSeller||sellers.find(x=>String(x.id)===String(currentSellerId));
 if(!s){alert("Profile not found.");return}
 if(commissionIsLocked(s)){alert("🔒 Messenger Locked: This shop's Messenger is locked because its 24-hour fees bill was not paid.");return;}
 const ready=await ensureCustomerReadyForAction("messenger",s);
 if(!ready)return;
 await openDirectSellerMessenger(s);
}
async function openCustomerConversation(shop){
 const customer=auth&&auth.currentUser;
 if(!customer)throw new Error("Please sign in to your customer account.");
 const sellerId=String(shop.id||"");
 const sellerOwnerId=String(shop.ownerUid||shop.uid||sellerId);
 if(!sellerId)throw new Error("This shop does not have a valid seller account.");
 if(sellerId===customer.uid||sellerOwnerId===customer.uid)throw new Error("You cannot message your own shop.");
 const conversationId=sellerId+"_"+customer.uid;
 const ref=db.collection("conversations").doc(conversationId);
 try{
  const snapshot=await ref.get();
  if(!snapshot.exists){
   await ref.set({
    customerId:customer.uid,
    sellerId:sellerId,
    sellerOwnerUid:sellerOwnerId,
    customerName:currentCustomerProfile&&currentCustomerProfile.fullName?currentCustomerProfile.fullName:"Customer",
    sellerName:shop.name||"Shop",
    lastMessage:"",
    lastMessageAt:firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt:firebase.firestore.FieldValue.serverTimestamp(),
    blockedBy:[],
    deletedFor:[],
    createdAt:firebase.firestore.FieldValue.serverTimestamp()
   }, {merge:true});
  }
  const latest=await ref.get();
  const data=latest.data()||{};
  if((data.deletedFor||[]).includes(customer.uid)){
   await ref.set({deletedFor:firebase.firestore.FieldValue.arrayRemove(customer.uid)}, {merge:true});
  }
  messengerConversationRef=ref;
  messengerCurrentConversation={id:conversationId,...data,sellerName:shop.name||"Business"};
  startMessengerMessages();
 }catch(err){
  console.error("Open conversation error:",err);
  throw new Error("Missing or insufficient permissions. Please check Firestore Rules for conversations.");
 }
}
function messengerBack(){
 if(messengerInboxMode)return;
 closeMessenger();
}
function closeMessenger(){
 clearMessengerView();
 document.getElementById("messengerModal").style.display="none";
}
function messengerChat(){document.getElementById("chatText").focus()}
function messengerPicture(){document.getElementById("chatPicture").click()}

document.getElementById("chatPicture").addEventListener("change",async function(){
 const previewContainer=document.getElementById("chatPicturePreviewContainer");
 const preview=document.getElementById("chatPicturePreview");
 messengerSelectedImage="";
 if(!this.files||!this.files[0]){previewContainer.classList.add("hidden");return}
 try{
  messengerSelectedImage=await compressImage(this.files[0]);
  preview.src=messengerSelectedImage;
  previewContainer.classList.remove("hidden");
  document.getElementById("messengerStatus").textContent="Picture ready to send.";
 }catch(error){
  this.value="";
  previewContainer.classList.add("hidden");
  document.getElementById("messengerStatus").textContent=error.message;
 }
});

function cancelChatPicture(){
 messengerSelectedImage="";
 document.getElementById("chatPicture").value="";
 document.getElementById("chatPicturePreviewContainer").classList.add("hidden");
 document.getElementById("messengerStatus").textContent="Picture canceled.";
}

function startMessengerMessages(){
 stopMessengerListener();
 if(!messengerConversationRef)return;
 document.getElementById("messengerInbox").classList.add("hidden");
 document.getElementById("messengerInboxTools").classList.add("hidden");
 document.getElementById("messengerMessages").classList.remove("hidden");
 document.getElementById("messengerConversationTools").classList.remove("hidden");
 document.getElementById("messengerExtra").classList.remove("hidden");
 document.getElementById("messengerBack").classList.remove("hidden");
 messengerMessagesUnsubscribe=messengerConversationRef.collection("messages")
  .orderBy("createdAt","asc")
  .onSnapshot(snapshot=>{
   const messages=snapshot.docs.map(doc=>({id:doc.id,...doc.data()}));
   renderMessengerMessages(messages);
  },error=>{
   console.error("Messenger message listener error:",error);
   document.getElementById("messengerStatus").textContent="Unable to load messages: "+(error.message||"Check Firestore rules.");
  });
 refreshMessengerControls();
}

async function dismissOrderNotificationMessage(messageData, itemElement){
 if(!messengerConversationRef || !messageData || !messageData.id) return;
 if(messengerCurrentRole !== "seller") return;
 if(itemElement) itemElement.remove();
 try {
  await messengerConversationRef.collection("messages").doc(messageData.id).delete();
  document.getElementById("messengerStatus").textContent = "Order notification cleared.";
 } catch (err) {
  try {
   await messengerConversationRef.collection("messages").doc(messageData.id).set({
    dismissedByShop: true
   }, { merge: true });
  } catch (e2) {
   console.warn("Unable to clear order notification:", err, e2);
  }
 }
}

function toggleMessengerMessageActions(item){
 const actions=item.querySelector(".messenger-message-actions");
 if(!actions)return;
 actions.classList.toggle("hidden");
}

function renderMessengerMessages(messages){
 const box=document.getElementById("messengerMessages");
 box.innerHTML="";
 const visibleMessages=(messages||[]).filter(m=>{
  if((m.isOrderNotification || m.type==="order_notification") && m.dismissedByShop && messengerCurrentRole==="seller"){
   return false;
  }
  return true;
 });
 if(!visibleMessages.length){
  box.innerHTML='<p class="note" style="text-align:center;">No messages yet. Start the conversation.</p>';
  return;
 }
 visibleMessages.forEach(messageData=>{
  const isOrderNotif = !!(messageData.isOrderNotification || messageData.type === "order_notification");
  const mine=!isOrderNotif && messageData.senderId===messengerCurrentUser.uid;
  const item=document.createElement("div");
  item.className="messenger-message"+(mine?" mine":"")+(isOrderNotif?" order-notif":"");

  if(isOrderNotif){
   const badge=document.createElement("div");
   badge.style.cssText="font-weight:bold;font-size:12px;color:#b45309;margin-bottom:4px;";
   badge.textContent=messengerCurrentRole==="seller"?"🔔 Customer Order Notification":"🛍️ Your Sent Order";
   item.appendChild(badge);

   if(Array.isArray(messageData.items)&&messageData.items.length){
    const thumbsRow=document.createElement("div");
    thumbsRow.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;";
    messageData.items.forEach(it=>{
     const chip=document.createElement("div");
     chip.style.cssText="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #f59e0b66;border-radius:8px;padding:4px 7px;font-size:12px;";
     chip.innerHTML=makeSmallOrderThumb(it.image||"","📦")+'<span><strong></strong> · Rs. '+(Number(it.price)||0)+'</span>';
     chip.querySelector("strong").textContent=it.name||"Item";
     thumbsRow.appendChild(chip);
    });
    item.appendChild(thumbsRow);
   }

   const text=document.createElement("div");
   text.style.whiteSpace="pre-wrap";
   text.textContent=messageData.text||"";
   item.appendChild(text);

   if(messengerCurrentRole==="seller"){
    const tapHint=document.createElement("span");
    tapHint.className="message-tap-hint";
    tapHint.textContent="Tap notification to dismiss";
    item.appendChild(tapHint);

    item.addEventListener("click",(ev)=>{
     ev.stopPropagation();
     dismissOrderNotificationMessage(messageData, item);
    });
   }
  }else if(messageData.type==="image"&&messageData.imageData){
   const image=document.createElement("img");
   image.src=messageData.imageData;
   image.alt="Shared picture";
   image.loading="lazy";
   image.onclick=(ev)=>{ev.stopPropagation();openProfileLightbox(messageData.imageData,"","");};
   item.appendChild(image);

   const actions=document.createElement("div");
   actions.className="messenger-message-actions hidden";

   const downloadButton=document.createElement("button");
   downloadButton.type="button";
   downloadButton.className="light";
   downloadButton.textContent="Download / Save Picture";
   downloadButton.onclick=(event)=>{
    event.stopPropagation();
    downloadMessengerImage(messageData.imageData);
   };
   actions.appendChild(downloadButton);

   if(mine){
    const deleteButton=document.createElement("button");
    deleteButton.type="button";
    deleteButton.className="light";
    deleteButton.textContent="Delete Picture";
    deleteButton.onclick=(event)=>{
     event.stopPropagation();
     deleteMessengerMessage(messageData.id);
    };
    actions.appendChild(deleteButton);
   }
   item.appendChild(actions);
   item.addEventListener("click",()=>toggleMessengerMessageActions(item));
  }else{
   const text=document.createElement("div");
   text.style.whiteSpace="pre-wrap";
   text.textContent=messageData.text||"";
   item.appendChild(text);

   if(mine){
    const actions=document.createElement("div");
    actions.className="messenger-message-actions hidden";
    const deleteButton=document.createElement("button");
    deleteButton.type="button";
    deleteButton.className="light";
    deleteButton.textContent="Delete Message";
    deleteButton.onclick=(event)=>{
     event.stopPropagation();
     deleteMessengerMessage(messageData.id);
    };
    actions.appendChild(deleteButton);
    item.appendChild(actions);
   }
   item.addEventListener("click",()=>toggleMessengerMessageActions(item));
  }

  const time=document.createElement("small");
  time.style.cssText="display:block;font-size:10px;color:#66736a;margin-top:5px";
  time.textContent=messageData.createdAt&&messageData.createdAt.toDate
   ?messageData.createdAt.toDate().toLocaleString():"";
  item.appendChild(time);

  box.appendChild(item);
 });
 box.scrollTop=box.scrollHeight;
}

async function sendMessengerMessage(){
 if(messengerBusy)return;
 if(!messengerConversationRef||!messengerCurrentUser){alert("Open a conversation first.");return}
 const text=document.getElementById("chatText").value.trim();
 const imageData=messengerSelectedImage;
 if(!text&&!imageData){alert("Type a message or select a picture.");return}
 const button=document.getElementById("sendMessengerButton");
 messengerBusy=true;button.disabled=true;button.textContent="Sending...";
 try{
  const conversationSnapshot=await messengerConversationRef.get();
  if(!conversationSnapshot.exists)throw new Error("Conversation not found.");
  const conversation=conversationSnapshot.data()||{};

  const database=messengerDbForRole(messengerCurrentRole);
  const shopSnap=await database.collection("sellers").doc(String(conversation.sellerId)).get();
  if(shopSnap.exists&&commissionIsLocked(shopSnap.data()||{})){
   document.getElementById("messengerStatus").textContent="🔒 Messenger Locked: 24-hour fees deadline expired.";
   throw new Error("Messenger is locked because the shop's 24-hour fees bill was not paid.");
  }

  const blockedBy=conversation.blockedBy||[];
  if(blockedBy.length){
   document.getElementById("messengerStatus").textContent="This conversation is blocked. Unblock it before sending messages.";
   throw new Error("This conversation is blocked.");
  }
  const senderName=messengerUserName(messengerCurrentRole);
  const messageData={
   senderId:messengerCurrentUser.uid,
   senderName:senderName,
   type:imageData?"image":"text",
   text:text,
   createdAt:firebase.firestore.FieldValue.serverTimestamp()
  };
  if(imageData)messageData.imageData=imageData;
  const previewText=imageData?(text||"Picture"):text;
  const batch=database.batch();
  const messageRef=messengerConversationRef.collection("messages").doc();
  batch.set(messageRef,messageData);
  batch.set(messengerConversationRef,{
   lastMessage:previewText.slice(0,180),
   lastMessageAt:firebase.firestore.FieldValue.serverTimestamp(),
   updatedAt:firebase.firestore.FieldValue.serverTimestamp()
  }, {merge:true});
  await batch.commit();
  document.getElementById("chatText").value="";
  document.getElementById("chatPicture").value="";
  document.getElementById("chatPicturePreviewContainer").classList.add("hidden");
  messengerSelectedImage="";
  document.getElementById("messengerStatus").textContent="Message sent.";
 }catch(error){
  console.error("Messenger send error:",error);
  if(error.message!=="This conversation is blocked.")showError("Message could not be sent",error);
 }finally{
  messengerBusy=false;button.disabled=false;button.textContent="Send";
 }
}
function downloadMessengerImage(dataURL){
 if(!dataURL||!/^data:image\//i.test(dataURL)){alert("Picture is not available to download.");return}
 const link=document.createElement("a");
 link.href=dataURL;
 link.download="daily-ride-bazaar-picture-"+Date.now()+".jpg";
 document.body.appendChild(link);link.click();link.remove();
}
async function deleteMessengerMessage(messageId){
 if(!messengerConversationRef||!messageId||!messengerCurrentUser)return;
 const ok = await showCustomConfirm("Delete this message from the conversation?");
 if(!ok)return;
 try{
  const ref=messengerConversationRef.collection("messages").doc(messageId);
  const snapshot=await ref.get();
  if(!snapshot.exists)return;
  if(snapshot.data().senderId!==messengerCurrentUser.uid)throw new Error("You can only delete your own messages.");
  await ref.delete();
 }catch(error){showError("Unable to delete message",error)}
}
async function refreshMessengerControls(){
 if(!messengerConversationRef||!messengerCurrentUser)return;
 try{
  const snapshot=await messengerConversationRef.get();
  if(!snapshot.exists)return;
  const data=snapshot.data()||{};
  const database=messengerDbForRole(messengerCurrentRole);
  const shopSnap=await database.collection("sellers").doc(String(data.sellerId)).get();
  const shopLocked=shopSnap.exists&&commissionIsLocked(shopSnap.data()||{});

  const blockedBy=data.blockedBy||[];
  const isBlocked=blockedBy.includes(messengerCurrentUser.uid);
  const blockedByOther=blockedBy.some(uid=>uid!==messengerCurrentUser.uid);
  const button=document.getElementById("blockChatButton");
  button.textContent=isBlocked?"Unblock":"Block";
  const sendButton=document.getElementById("sendMessengerButton");
  const textArea=document.getElementById("chatText");
  const pictureButton=document.querySelector("#messengerExtra .msg-pic-btn");
  const blocked=isBlocked||blockedByOther||shopLocked;
  sendButton.disabled=blocked;
  textArea.disabled=blocked;
  if(pictureButton)pictureButton.disabled=blocked;
  document.getElementById("messengerStatus").textContent=shopLocked
   ?"🔒 Messenger Locked: Shop's 24-hour fees bill is overdue."
   :blocked
    ?(isBlocked?"You blocked this chat. Unblock to send messages.":"This person has blocked this chat.")
    :"Connected";
 }catch(error){
  console.error("Unable to refresh messenger controls:",error);
 }
}
async function toggleBlockChat(){
 if(!messengerConversationRef||!messengerCurrentUser)return;
 try{
  const snapshot=await messengerConversationRef.get();
  if(!snapshot.exists)throw new Error("Conversation not found.");
  const data=snapshot.data()||{};
  const blockedBy=data.blockedBy||[];
  const isBlocked=blockedBy.includes(messengerCurrentUser.uid);
  if(isBlocked){
   await messengerConversationRef.set({blockedBy:firebase.firestore.FieldValue.arrayRemove(messengerCurrentUser.uid)}, {merge:true});
   document.getElementById("messengerStatus").textContent="Chat unblocked.";
  }else{
   await messengerConversationRef.set({blockedBy:firebase.firestore.FieldValue.arrayUnion(messengerCurrentUser.uid)}, {merge:true});
   document.getElementById("messengerStatus").textContent="Chat blocked. No notification is sent.";
  }
  await refreshMessengerControls();
 }catch(error){showError("Unable to update block settings",error)}
}
async function deleteCompleteChat(){
 if(!messengerConversationRef||!messengerCurrentUser)return;
 const ok = await showCustomConfirm("Delete this chat from your Messenger only? The other person's copy will remain.");
 if(!ok)return;
 try{
  await messengerConversationRef.set({
   deletedFor:firebase.firestore.FieldValue.arrayUnion(messengerCurrentUser.uid)
  }, {merge:true});
  document.getElementById("messengerStatus").textContent="Chat removed from your Messenger.";
  closeMessenger();
 }catch(error){showError("Unable to delete chat",error)}
}
async function loadMessengerInbox(){
 if(!messengerCurrentUser||!messengerCurrentRole)return;
 const box=document.getElementById("messengerInbox");
 box.innerHTML='<p class="note">Loading conversations...</p>';
 try{
  const database=messengerDbForRole(messengerCurrentRole);
  const convMap=new Map();
  if(messengerCurrentRole==="seller"){
   const sellerIds=getActiveSellerMatchIds();
   await Promise.all(sellerIds.map(async sId=>{
    const snap1=await database.collection("conversations").where("sellerId","==",sId).get();
    snap1.docs.forEach(doc=>convMap.set(doc.id,{id:doc.id,...doc.data()}));
    const snap2=await database.collection("conversations").where("sellerOwnerUid","==",sId).get().catch(()=>({docs:[]}));
    snap2.docs.forEach(doc=>convMap.set(doc.id,{id:doc.id,...doc.data()}));
   }));
  }else{
   const snapshot=await database.collection("conversations").where("customerId","==",messengerCurrentUser.uid).get();
   snapshot.docs.forEach(doc=>convMap.set(doc.id,{id:doc.id,...doc.data()}));
  }
  const matchIds=messengerCurrentRole==="seller"?getActiveSellerMatchIds():[messengerCurrentUser.uid];
  allConversationsList=Array.from(convMap.values())
   .filter(item=>!(item.deletedFor||[]).some(delId=>matchIds.includes(String(delId))))
   .sort((a,b)=>{
    const ta=a.lastMessageAt&&a.lastMessageAt.toMillis?a.lastMessageAt.toMillis():0;
    const tb=b.lastMessageAt&&b.lastMessageAt.toMillis?b.lastMessageAt.toMillis():0;
    return tb-ta;
   });
  if(messengerCurrentRole==="seller"){
   const el=document.getElementById("sellerInboxCount");
   if(el)el.textContent="("+allConversationsList.length+")";
  }else{
   const el=document.getElementById("floatingMessengerCount");
   if(el)el.textContent=allConversationsList.length?"("+allConversationsList.length+")":"";
  }
  renderInboxItems(allConversationsList);
  document.getElementById("messengerStatus").textContent=allConversationsList.length+" conversation(s).";
 }catch(error){
  console.error("Messenger inbox error:",error);
  box.innerHTML='<div class="panel"><p class="note">Unable to load conversations. Check your Firestore rules and internet connection.</p></div>';
  document.getElementById("messengerStatus").textContent=error.message||"Inbox unavailable.";
 }
}

function renderInboxItems(conversations){
 const box=document.getElementById("messengerInbox");
 box.innerHTML="";
 if(!conversations.length){
  box.innerHTML='<div class="panel"><p class="note">No conversations found.</p></div>';
  return;
 }
 conversations.forEach(conversation=>{
  const row=document.createElement("button");
  row.type="button";row.className="messenger-inbox-item";
  const info=document.createElement("span");info.className="inbox-info";
  const name=document.createElement("strong");
  name.textContent=messengerCurrentRole==="seller"
   ?(conversation.customerName||"Customer")
   :(conversation.sellerName||"Shop");
  const last=document.createElement("small");
  last.textContent=conversation.lastMessage||"Start conversation";
  const status=document.createElement("small");
  status.textContent=(conversation.blockedBy||[]).length?"Blocked":"Open conversation";
  info.append(name,last,status);
  row.append(info);
  row.onclick=()=>openInboxConversation(conversation);
  box.appendChild(row);
 });
}

function filterMessengerInbox(){
 const query=(document.getElementById("inboxSearchInput").value||"").trim().toLowerCase();
 const filtered=allConversationsList.filter(c=>{
  const targetName=messengerCurrentRole==="seller"?(c.customerName||"Customer"):(c.sellerName||"Shop");
  return targetName.toLowerCase().includes(query);
 });
 renderInboxItems(filtered);
}

async function openInboxConversation(conversation){
 try{
  stopMessengerListener();
  const database=messengerDbForRole(messengerCurrentRole);
  const shopSnap=await database.collection("sellers").doc(String(conversation.sellerId)).get();
  if(shopSnap.exists&&commissionIsLocked(shopSnap.data()||{})){
   alert("🔒 Messenger Locked: This shop's Messenger is locked because its 24-hour fees bill was not paid.");
   return;
  }
  const ref=database.collection("conversations").doc(conversation.id);
  const snapshot=await ref.get();
  if(!snapshot.exists)throw new Error("Conversation not found.");
  const data=snapshot.data()||{};
  const uid=messengerCurrentUser.uid;
  const sellerIds=messengerCurrentRole==="seller"?getActiveSellerMatchIds():[];
  const isParticipant=data.customerId===uid||data.sellerId===uid||data.sellerOwnerUid===uid||sellerIds.includes(String(data.sellerId))||sellerIds.includes(String(data.sellerOwnerUid||""));
  if(!isParticipant)throw new Error("You are not a participant in this conversation.");
  if((data.deletedFor||[]).includes(uid)){
   await ref.set({deletedFor:firebase.firestore.FieldValue.arrayRemove(uid)}, {merge:true});
  }
  messengerConversationRef=ref;
  messengerCurrentConversation={id:conversation.id,...data};
  messengerInboxMode=false;
  document.getElementById("messengerTitle").textContent="Messenger";
  document.getElementById("messengerName").textContent=messengerCurrentRole==="seller"
   ?(conversation.customerName||"Customer")
   :(conversation.sellerName||"Shop");
  document.getElementById("messengerInbox").classList.add("hidden");
  document.getElementById("messengerInboxTools").classList.add("hidden");
  document.getElementById("messengerMessages").classList.remove("hidden");
  document.getElementById("messengerConversationTools").classList.remove("hidden");
  document.getElementById("messengerExtra").classList.remove("hidden");
  document.getElementById("messengerBack").classList.remove("hidden");
  startMessengerMessages();
 }catch(error){showError("Unable to open conversation",error)}
}
function openSellerInbox(){
 const currentShop=sellers.find(x=>String(x.id)===String(currentSellerId));
 if(currentShop&&commissionIsLocked(currentShop)){alert("🔒 Messenger Locked: Pay your Token ID bill in Wallet to unlock Messenger.");return;}
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user){alert("Please sign in to your seller account first.");return}
 if(!currentSellerId){alert("Your shop profile is not selected.");return}
 openMessengerInbox();
}

document.getElementById("chatText").addEventListener("keydown",function(e){
 if(e.key==="Enter"&&!e.shiftKey){
  e.preventDefault();
  sendMessengerMessage();
 }
});

async function openDirectCustomerInbox(){
 const user=auth&&auth.currentUser;
 if(!user){alert("Please sign in first.");return}
 clearMessengerView();
 messengerCurrentRole="customer";
 messengerCurrentUser=user;
 messengerInboxMode=true;
 document.getElementById("messengerTitle").textContent="Messenger";
 document.getElementById("messengerName").textContent="Your conversations";
 document.getElementById("messengerBack").classList.add("hidden");
 document.getElementById("messengerInboxTools").classList.remove("hidden");
 document.getElementById("messengerInbox").classList.remove("hidden");
 document.getElementById("messengerMessages").classList.add("hidden");
 document.getElementById("messengerExtra").classList.add("hidden");
 openMessengerModal();
 loadMessengerInbox();
}

async function openCustomerInbox(){
 const ready=await ensureCustomerReadyForAction("messenger",null);
 if(!ready)return;
 await openDirectCustomerInbox();
}

async function shareSellerProfile(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));if(!s){alert("Save your profile first.");return}
 await shareProfile(s);
}
async function shareCurrentSeller(){if(activeSeller)await shareProfile(activeSeller)}
async function shareProfile(s){
 const link=window.location.origin+window.location.pathname+"?seller="+encodeURIComponent(s.id);
 try{
  if(navigator.share)await navigator.share({title:s.name||"DAILY RIDE BAZAAR",text:(s.name||"DAILY RIDE BAZAAR")+" profile",url:link});
  else if(navigator.clipboard){await navigator.clipboard.writeText(link);alert("Profile link copied.")}
  else showCustomAlert("Profile link: "+link);
 }catch(e){if(e.name!=="AbortError")alert("Unable to share. Please try again.")}
}
function toggleBio(id){
 const el=document.getElementById(id);const s=sellers.find(x=>String(x.id)===String(currentSellerId));if(!s)return;
 const expanded=el.dataset.expanded!=="true";el.dataset.expanded=String(expanded);
 el.textContent=expanded?(s.bio||""):(s.bio||"").slice(0,100)+(s.bio&&s.bio.length>100?"…":"");
}

/* DAILY RIDE BAZAAR AUTOMATED BILLER-TOKEN & 24-HOUR LOCK SYSTEM */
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
function updateCommissionBell(alertOn){
 const bell=document.getElementById("commissionBell");
 if(bell)bell.classList.toggle("has-alert",!!alertOn);
 const walletDot=document.getElementById("walletAlertDot");
 if(walletDot)walletDot.classList.toggle("hidden",!alertOn);
}
async function ensureCommissionProfile(shopId){
 if(!shopId)throw new Error("Shop profile is missing.");
 const ref=commissionShopRef(shopId);
 const snap=await ref.get();
 if(!snap.exists)throw new Error("Shop profile was not found.");
 const data=snap.data()||{};
 const patch={};
 if(!data.commissionToken)patch.commissionToken=makeCommissionToken(shopId);
 if(typeof data.commissionBalance!=="number")patch.commissionBalance=0;
 if(typeof data.totalOrders!=="number")patch.totalOrders=0;
 if(typeof data.totalCommissionEarned!=="number")patch.totalCommissionEarned=0;
 if(typeof data.totalCommissionPaid!=="number")patch.totalCommissionPaid=0;
 if(typeof data.commissionLocked!=="boolean")patch.commissionLocked=false;
 if(!data.paymentMethods)patch.paymentMethods={easypaisa:null,jazzcash:null,bank:null,cod:true};
 else if(typeof data.paymentMethods.cod!=="boolean")patch.paymentMethods={...data.paymentMethods,cod:true};

 try{
  const ordSnap=await sellerDb.collection("shopCommissionOrders").where("shopId","==",String(shopId)).get();
  if(!ordSnap.empty){
   let calcTotalOrders=0,calcTotalEarned=0,calcUnpaidBalance=0,earliestUnpaidDue=null,earliestUnpaidCreated=null;
   ordSnap.forEach(d=>{
    const o=d.data()||{};
    calcTotalOrders+=1;
    const fee=commissionMoney(o.commissionAmount);
    calcTotalEarned=commissionMoney(calcTotalEarned+fee);
    if(o.status!=="paid"){
     calcUnpaidBalance=commissionMoney(calcUnpaidBalance+fee);
     const due=commissionDueDate({dueAt:o.dueAt});
     if(due&&(!earliestUnpaidDue||due.getTime()<earliestUnpaidDue.getTime()))earliestUnpaidDue=due;
     const cr=o.createdAt&&typeof o.createdAt.toDate==="function"?o.createdAt.toDate():null;
     if(cr&&(!earliestUnpaidCreated||cr.getTime()<earliestUnpaidCreated.getTime()))earliestUnpaidCreated=cr;
    }
   });
   const curOrders=Math.max(0,Number(data.totalOrders)||0);
   const curEarned=commissionMoney(data.totalCommissionEarned);
   const curBalance=commissionMoney(data.commissionBalance);
   if(calcTotalOrders>curOrders)patch.totalOrders=calcTotalOrders;
   if(calcTotalEarned>curEarned)patch.totalCommissionEarned=calcTotalEarned;
   if(calcUnpaidBalance>curBalance){
    patch.commissionBalance=calcUnpaidBalance;
    if(!data.commissionDueAt&&earliestUnpaidDue)patch.commissionDueAt=earliestUnpaidDue;
    if(!data.firstOrderAt&&earliestUnpaidCreated)patch.firstOrderAt=earliestUnpaidCreated;
   }
  }
 }catch(syncErr){console.warn("Order sync check:",syncErr)}

 if(Object.keys(patch).length){patch.commissionUpdatedAt=firebase.firestore.FieldValue.serverTimestamp();await ref.set(patch,{merge:true})}
 return {...data,...patch,id:String(shopId)};
}
async function refreshCommissionAccount(){
 if(!currentSellerId||!sellerDb)return;
 try{
  const shop=await ensureCommissionProfile(currentSellerId);
  if(!commissionShopUnsubscribe){
   commissionShopUnsubscribe=sellerDb.collection("sellers").doc(String(currentSellerId)).onSnapshot((docSnap)=>{
    const liveData=docSnap.data()||{};
    const countNow=Number(liveData.totalOrders)||0;
    if(lastNotifiedOrderCount!==null&&countNow>lastNotifiedOrderCount){
     const notif=liveData.lastOrderNotification||{};
     const dueDt=commissionDueDate({dueAt:liveData.commissionDueAt});
     const dueTxt=dueDt?dueDt.toLocaleString():"within 24 hours";
     showCommissionToast(
      "New Order Notification · 5% Fees Added",
      "Order: Rs. "+commissionMoney(notif.orderAmount)+" | 5% Fees: Rs. "+commissionMoney(notif.commissionAmount)+" | Unpaid Bill: Rs. "+commissionMoney(liveData.commissionBalance)+" | Deadline: "+dueTxt,
      false
     );
     renderShopOrdersList();
    }
    lastNotifiedOrderCount=countNow;
    if(commissionAccountBusy)return;
    commissionAccountBusy=true;
    refreshCommissionAccount().finally(()=>{commissionAccountBusy=false});
   },error=>console.error("Fees account listener:",error));
  }else if(lastNotifiedOrderCount===null){
   lastNotifiedOrderCount=Number(shop.totalOrders)||0;
  }

  const token=shop.commissionToken||makeCommissionToken(currentSellerId);
  document.getElementById("commissionModalToken").textContent=token;
  const tokInp=document.getElementById("payFeesTokenInput");
  if(tokInp&&!tokInp.value)tokInp.value=token;

  const balance=commissionMoney(shop.commissionBalance);
  const totalOrders=Math.max(0,Number(shop.totalOrders)||0);
  const totalEarned=commissionMoney(shop.totalCommissionEarned);
  const totalPaid=commissionMoney(shop.totalCommissionPaid);
  const locked=commissionIsLocked(shop);

  if(locked&&shop.commissionLocked!==true){
   commissionShopRef(currentSellerId).set({commissionLocked:true},{merge:true}).catch(()=>{});
  }

  document.getElementById("commissionTotalOrders").textContent=String(totalOrders);
  document.getElementById("commissionTotalEarned").textContent="Rs. "+totalEarned;
  document.getElementById("commissionTotalPaid").textContent="Rs. "+totalPaid;
  document.getElementById("commissionModalBalance").textContent="Rs. "+balance;
  document.getElementById("commissionAccountState").textContent=locked?"🔒 Locked":"Unlocked";

  const methods=shop.paymentMethods||{};
  ["easypaisa","jazzcash"].forEach(method=>{
   const item=methods[method]||null;
   const summary=document.getElementById("method-"+method+"-summary");
   if(summary)summary.textContent=item&&item.accountName&&item.accountNumber?"Enabled · "+item.accountName+" ("+item.accountNumber+")":"Not enabled";
  });
  const bankItem=methods.bank||null;
  const bankSummary=document.getElementById("method-bank-summary");
  if(bankSummary)bankSummary.textContent=bankItem&&bankItem.accountNumber?"Enabled · "+(bankItem.bankName?bankItem.bankName+" - ":"")+(bankItem.accountName||"Account")+" ("+bankItem.accountNumber+")":"Not enabled";

  const alertBox=document.getElementById("commissionAlert");
  if(alertBox){
   alertBox.className="commission-status"+(locked?" danger":balance>0?" pending":"");
   alertBox.textContent=locked
    ?"🔒 Shopping Cart & Messenger Locked: 24 hours expired without payment. Pay Rs. "+balance+" using Token ID "+token+" to unlock."
    :balance>0
     ?"Unpaid 5% Fees Bill: Rs. "+balance+". Pay via Token ID "+token+" before timer reaches 00:00:00."
     :"Bill Clear (Rs. 0). Shopping Cart and Messenger are unlocked.";
  }
  updateCommissionBell(balance>0||locked);

  const due=commissionDueDate({dueAt:shop.commissionDueAt});
  if(due&&balance>0){
   startCommissionCountdown(due);
  }else{
   stopCommissionCountdown();
   const cd=document.getElementById("commissionCountdown");
   if(cd)cd.textContent="00:00:00";
  }

  const profile=sellers.find(x=>String(x.id)===String(currentSellerId));
  if(profile)Object.assign(profile,shop,{id:String(currentSellerId)});

  if(commissionPaymentUnsubscribe){commissionPaymentUnsubscribe();commissionPaymentUnsubscribe=null}
  commissionPaymentUnsubscribe=sellerDb.collection("commissionPayments").where("shopId","==",String(currentSellerId)).onSnapshot(snapshot=>{
   const history=document.getElementById("commissionPaymentHistory");history.innerHTML="";
   if(snapshot.empty){history.textContent="No paid bills yet.";return}
   const paymentItems=snapshot.docs.map(d=>({id:d.id,...(d.data()||{})})).sort((a,b)=>(b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():0)-(a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():0));
   paymentItems.forEach(payment=>{
    const row=document.createElement("div");row.className="commission-status";
    const dt=payment.createdAt&&payment.createdAt.toDate?payment.createdAt.toDate().toLocaleString():"";
    row.textContent="Paid Rs. "+commissionMoney(payment.amount)+" · Token: "+(payment.token||token)+(payment.transactionId?" · TID: "+payment.transactionId:"")+(dt?" · "+dt:"");
    history.appendChild(row);
   });
  },error=>console.error("Fees payment history listener:",error));
  renderDashboardProducts();
 }catch(error){
  console.error("Fees account load failed:",error);
  document.getElementById("commissionModalToken").textContent=makeCommissionToken(currentSellerId);
  if(document.getElementById("commissionAlert"))document.getElementById("commissionAlert").textContent="Fees account could not load. Check Firebase permissions.";
 }
}

async function submitShopFeesWithTid(){
 if(!currentSellerId||!sellerDb){alert("Shop wallet unavailable.");return;}
 const tokenVal=(document.getElementById("payFeesTokenInput").value||"").trim().toUpperCase();
 const amtVal=commissionMoney(document.getElementById("payFeesAmountInput").value);
 const tidVal=(document.getElementById("payFeesTidInput").value||"").trim();
 const fb=document.getElementById("payFeesFeedback");
 const btn=document.getElementById("submitFeesTidBtn");
 if(!tokenVal){alert("Please enter your Token ID.");return;}
 if(amtVal<=0){alert("Please enter valid paid amount.");return;}
 if(!tidVal){alert("Please enter Transaction ID (TID).");return;}
 btn.disabled=true;btn.textContent="Submitting...";
 if(fb)fb.textContent="Verifying and updating fees bill...";
 try{
  const snap=await sellerDb.collection("sellers").where("commissionToken","==",tokenVal).get();
  if(snap.empty)throw new Error("Token ID not found.");
  const doc=snap.docs[0];
  const shopData=doc.data()||{};
  const currentBalance=commissionMoney(shopData.commissionBalance);
  if(currentBalance<=0)throw new Error("No unpaid fees due on this Token ID.");
  const shopRef=sellerDb.collection("sellers").doc(doc.id);
  const paymentRef=sellerDb.collection("commissionPayments").doc();
  const remaining=commissionMoney(Math.max(0,currentBalance-amtVal));

  await sellerDb.runTransaction(async transaction=>{
   const freshSnap=await transaction.get(shopRef);
   if(!freshSnap.exists)throw new Error("Shop account not found.");
   const freshData=freshSnap.data()||{};
   const freshBal=commissionMoney(freshData.commissionBalance);
   const nextRem=commissionMoney(Math.max(0,freshBal-amtVal));
   const nextPaid=commissionMoney((commissionMoney(freshData.totalCommissionPaid))+amtVal);
   transaction.update(shopRef,{
    commissionBalance:nextRem,
    totalCommissionPaid:nextPaid,
    firstOrderAt:nextRem===0?null:(freshData.firstOrderAt||null),
    commissionDueAt:nextRem===0?null:(freshData.commissionDueAt||null),
    commissionLocked:false,
    commissionLastPaidAt:firebase.firestore.FieldValue.serverTimestamp(),
    commissionUpdatedAt:firebase.firestore.FieldValue.serverTimestamp()
   });
   transaction.set(paymentRef,{
    shopId:doc.id,
    ownerUid:freshData.ownerUid||freshData.uid||doc.id,
    token:tokenVal,
    transactionId:tidVal,
    biller:"DAILY RIDE BAZAAR",
    amount:amtVal,
    status:"submitted_tid",
    createdAt:firebase.firestore.FieldValue.serverTimestamp()
   });
  });

  if(remaining===0){
   const unpaidOrders=await sellerDb.collection("shopCommissionOrders").where("shopId","==",doc.id).where("status","==","unpaid").get();
   if(!unpaidOrders.empty){
    const batch=sellerDb.batch();
    unpaidOrders.docs.forEach(o=>batch.update(o.ref,{status:"paid",tid:tidVal,paidAt:firebase.firestore.FieldValue.serverTimestamp()}));
    await batch.commit();
   }
  }

  document.getElementById("payFeesAmountInput").value="";
  document.getElementById("payFeesTidInput").value="";
  if(fb)fb.textContent="Submitted (TID: "+tidVal+"). Fees updated.";
  await refreshCommissionAccount();
  alert("Fees record submitted with TID ("+tidVal+"). Remaining unpaid bill: Rs. "+remaining);
 }catch(error){
  if(fb)fb.textContent=error&&error.message?error.message:"Unable to submit fees.";
  showError("Unable to submit fees",error);
 }finally{
  btn.disabled=false;btn.textContent="Submit Fees & Unlock Shop";
 }
}

async function settleTokenBillById(token,paidAmount){
 if(!sellerDb)throw new Error("Database unavailable.");
 const cleanToken=String(token||"").trim().toUpperCase();
 const snap=await sellerDb.collection("sellers").where("commissionToken","==",cleanToken).get();
 if(snap.empty)throw new Error("Invalid Token ID.");
 const doc=snap.docs[0];
 const shopRef=sellerDb.collection("sellers").doc(doc.id);
 const paymentRef=sellerDb.collection("commissionPayments").doc();

 await sellerDb.runTransaction(async transaction=>{
  const shopSnap=await transaction.get(shopRef);
  if(!shopSnap.exists)throw new Error("Shop account not found.");
  const shop=shopSnap.data()||{};
  const currentBalance=commissionMoney(shop.commissionBalance);
  if(currentBalance<=0)throw new Error("No unpaid fees due on this Token ID.");
  const amountToClear=paidAmount!==undefined?commissionMoney(paidAmount):currentBalance;
  const remaining=commissionMoney(Math.max(0,currentBalance-amountToClear));
  const oldPaid=commissionMoney(shop.totalCommissionPaid);

  transaction.update(shopRef,{
   commissionBalance:remaining,
   totalCommissionPaid:commissionMoney(oldPaid+amountToClear),
   firstOrderAt:remaining===0?null:(shop.firstOrderAt||null),
   commissionDueAt:remaining===0?null:(shop.commissionDueAt||null),
   commissionLocked:false,
   commissionLastPaidAt:firebase.firestore.FieldValue.serverTimestamp(),
   commissionUpdatedAt:firebase.firestore.FieldValue.serverTimestamp()
  });

  transaction.set(paymentRef,{
   shopId:doc.id,
   ownerUid:shop.ownerUid||shop.uid||doc.id,
   token:cleanToken,
   biller:"DAILY RIDE BAZAAR",
   amount:amountToClear,
   status:"verified",
   createdAt:firebase.firestore.FieldValue.serverTimestamp()
  });
 });

 const unpaidOrders=await sellerDb.collection("shopCommissionOrders").where("shopId","==",doc.id).where("status","==","unpaid").get();
 if(!unpaidOrders.empty){
  const batch=sellerDb.batch();
  unpaidOrders.docs.forEach(o=>batch.update(o.ref,{status:"paid",paidAt:firebase.firestore.FieldValue.serverTimestamp()}));
  await batch.commit();
 }
 return doc.id;
}

window.DailyRideBazaarBillerAPI={
 inquiryByToken:async function(token){
  const snap=await db.collection("sellers").where("commissionToken","==",String(token||"").trim().toUpperCase()).get();
  if(snap.empty)return {status:"NOT_FOUND"};
  const d=snap.docs[0].data()||{};
  return {status:"OK",billerName:"DAILY RIDE BAZAAR",token:d.commissionToken,payableAmount:commissionMoney(d.commissionBalance)};
 },
 paymentWebhook:async function(token,amountPaid){
  const shopId=await settleTokenBillById(token,amountPaid);
  return {status:"PAID_AND_UNLOCKED",shopId};
 }
};
window.SasstaBazarBillerAPI=window.DailyRideBazaarBillerAPI;

function startCommissionCountdown(dueDate){
 stopCommissionCountdown();
 const update=()=>{
  const remaining=dueDate.getTime()-Date.now();
  const cd=document.getElementById("commissionCountdown");
  if(cd)cd.textContent=formatCommissionTime(remaining);
  if(remaining<=0){
   stopCommissionCountdown();
   if(currentSellerId&&sellerDb){
    commissionShopRef(currentSellerId).set({commissionLocked:true},{merge:true}).catch(()=>{});
   }
   if(document.getElementById("commissionAlert")){
    document.getElementById("commissionAlert").textContent="🔒 24-hour deadline expired! Shopping Cart and Messenger are locked until Token ID bill is paid.";
    document.getElementById("commissionAlert").className="commission-status danger";
   }
   if(document.getElementById("commissionAccountState"))document.getElementById("commissionAccountState").textContent="🔒 Locked";
   updateCommissionBell(true);
  }
 };
 update();commissionCountdownInterval=setInterval(update,1000);
}
function stopCommissionCountdown(){if(commissionCountdownInterval){clearInterval(commissionCountdownInterval);commissionCountdownInterval=null}}
function openCommissionAccount(){openShopWallet()}
function closeCommissionAccount(){closeShopWallet()}

function editCommissionMethod(method){
 const shop=sellers.find(x=>String(x.id)===String(currentSellerId))||{};
 const saved=(shop.paymentMethods||{})[method]||{};
 if(method==="bank"){
  document.getElementById("method-bank-bankname").value=saved.bankName||"";
  document.getElementById("method-bank-name").value=saved.accountName||"";
  document.getElementById("method-bank-number").value=saved.accountNumber||"";
  document.getElementById("method-bank-form").classList.remove("hidden");
  return;
 }
 document.getElementById("method-"+method+"-name").value=saved.accountName||"";
 document.getElementById("method-"+method+"-number").value=saved.accountNumber||"";
 document.getElementById("method-"+method+"-form").classList.remove("hidden");
}
async function saveCommissionMethod(method){
 if(!currentSellerId||!sellerAuth||!sellerAuth.currentUser)return;
 let entry=null;
 if(method==="bank"){
  const bankName=document.getElementById("method-bank-bankname").value.trim();
  const accountName=document.getElementById("method-bank-name").value.trim();
  const accountNumber=document.getElementById("method-bank-number").value.trim();
  if(!bankName||!accountName||!accountNumber){alert("Please enter bank name, account title, and account number.");return}
  entry={enabled:true,bankName,accountName,accountNumber,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 }else{
  const accountName=document.getElementById("method-"+method+"-name").value.trim();
  const accountNumber=document.getElementById("method-"+method+"-number").value.trim();
  if(!accountName||!accountNumber){alert("Please enter account name and account number.");return}
  entry={enabled:true,accountName,accountNumber,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 }
 try{
  const ref=sellerRef(currentSellerId);const snap=await ref.get();if(!snap.exists)throw new Error("Shop profile not found.");
  const old=(snap.data()||{}).paymentMethods||{};
  const methods={...old,[method]:entry,cod:true};
  await ref.set({paymentMethods:methods,commissionUpdatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
  document.getElementById("method-"+method+"-form").classList.add("hidden");
  await refreshCommissionAccount();
 }catch(error){showError("Unable to save payment account",error)}
}
async function deleteCommissionMethod(method){
 if(!currentSellerId)return;
 const ok = await showCustomConfirm("Disable and remove this payment method from customer checkout?");
 if(!ok)return;
 try{
  const ref=sellerRef(currentSellerId);const snap=await ref.get();const methods=(snap.data()||{}).paymentMethods||{};methods[method]=null;methods.cod=true;
  await ref.set({paymentMethods:methods,commissionUpdatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
  document.getElementById("method-"+method+"-form").classList.add("hidden");await refreshCommissionAccount();
 }catch(error){showError("Unable to delete payment account",error)}
}

/* SAVE SELLER PROFILE */
document.getElementById("regForm").addEventListener("submit",async function(e){
 e.preventDefault();
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user||user.isAnonymous){document.getElementById("regMessage").textContent="Please sign in with Google or Facebook first.";showSection("login");return}
 if(!sellerDb){document.getElementById("regMessage").textContent="Seller database is unavailable. Please try again later.";return}
 const saveButton=document.getElementById("saveProfileButton");saveButton.disabled=true;saveButton.textContent="Saving...";
 try{
  const owned=await loadMyShops(user.uid);
  let ref,oldData=null;

  if(editingProfile&&currentSellerId){
   const selectedShop=owned.find(s=>String(s.id)===String(currentSellerId));
   if(!selectedShop)throw new Error("This shop does not belong to your signed-in account.");
   ref=sellerRef(currentSellerId);
   const oldDoc=await ref.get();
   if(!oldDoc.exists)throw new Error("Your shop profile could not be found.");
   oldData=oldDoc.data()||{};
  }else{
   if(owned.length>=1){
    currentSellerId=owned[0].id;
    rememberLastShop(user.uid,currentSellerId);
    alert("Your shop is already registered on this account. You can edit your registered shop profile.");
    showDashboard();
    return;
   }
   ref=sellerRef(user.uid);
   const existingDoc=await ref.get();
   if(existingDoc.exists){
    const existingData=existingDoc.data()||{};
    if(!isOwnedByUser({...existingData,id:existingDoc.id},user.uid)){
     throw new Error("This shop ID is already in use by another account. Please contact support.");
    }
    oldData=existingData;
   }
  }

  const selectedCategory=document.getElementById("regCategory").value||activeCategory;
  const sellerData={
   uid:user.uid,ownerUid:user.uid,
   category:oldData?(oldData.category||selectedCategory):selectedCategory,
   name:document.getElementById("shopName").value.trim(),
   bio:document.getElementById("bio").value.trim(),
   dp:selectedProfileImage||(oldData?oldData.dp||"":""),
   offer:oldData?(oldData.offer||""):"",
   commissionToken:oldData&&oldData.commissionToken?oldData.commissionToken:makeCommissionToken(ref.id),
   totalOrders:oldData&&typeof oldData.totalOrders==="number"?oldData.totalOrders:0,
   totalCommissionEarned:oldData&&typeof oldData.totalCommissionEarned==="number"?oldData.totalCommissionEarned:0,
   totalCommissionPaid:oldData&&typeof oldData.totalCommissionPaid==="number"?oldData.totalCommissionPaid:0,
   commissionBalance:oldData&&typeof oldData.commissionBalance==="number"?oldData.commissionBalance:0,
   firstOrderAt:oldData?oldData.firstOrderAt||null:null,
   commissionDueAt:oldData?oldData.commissionDueAt||null:null,
   commissionLocked:oldData?!!oldData.commissionLocked:false,
   paymentMethods:oldData&&oldData.paymentMethods?{...oldData.paymentMethods,cod:true}:{easypaisa:null,jazzcash:null,bank:null,cod:true},
   updatedAt:firebase.firestore.FieldValue.serverTimestamp()
  };
  if(!sellerData.category)throw new Error("Please select a category first.");
  if(!sellerData.name||!sellerData.bio)throw new Error("Please enter your business name and bio.");
  if(!oldData)sellerData.createdAt=firebase.firestore.FieldValue.serverTimestamp();

  await ref.set(sellerData,{merge:true});
  currentSellerId=ref.id;rememberLastShop(user.uid,ref.id);
  creatingNewShop=false;sellerRegistrationPending=false;editingProfile=false;selectedProfileImage="";
  document.getElementById("profileImageFile").value="";
  activeCategory=sellerData.category;
  await loadMyShops(user.uid);
  document.getElementById("regMessage").textContent="";
  showDashboard();
 }catch(error){
  showError("Unable to save profile",error);
  document.getElementById("regMessage").textContent="Profile could not be saved: "+(error&&error.message?error.message:"Check your internet connection and Firebase setup.");
 }finally{saveButton.disabled=false;saveButton.textContent="Save"}
});

function openProfileForEdit(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));if(!s)return;
 editingProfile=true;creatingNewShop=false;activeCategory=s.category;selectedProfileImage="";
 document.getElementById("regCategory").value=s.category;
 document.getElementById("shopName").value=s.name||"";
 document.getElementById("bio").value=s.bio||"";
 document.getElementById("regMessage").textContent="";
 document.getElementById("profileImageFile").value="";
 document.getElementById("registrationHeading").textContent="Edit Registered Shop";
 const preview=document.getElementById("profileImagePreview");
 if(s.dp){preview.src=s.dp;preview.classList.remove("hidden")}else preview.classList.add("hidden");
 showSection("registration");
}
function editSavedProfile(){if(currentSellerId!==null)openProfileForEdit();else document.getElementById("regMessage").textContent="Save your profile first."}
async function registrationBack(){
 if(editingProfile){showDashboard();return}
 sellerRegistrationPending=false;creatingNewShop=false;
 const user=sellerAuth&&sellerAuth.currentUser;
 if(user&&!user.isAnonymous){
  try{
   const owned=await loadMyShops(user.uid);
   if(owned.length){currentSellerId=owned[0].id;showDashboard();return}
  }catch(error){console.error(error)}
 }
 showSection("registrationCategory");
}

function showDashboard(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));
 if(!s){showSection("home");return}
 const user=sellerAuth&&sellerAuth.currentUser;
 if(user&&isOwnedByUser(s,user.uid))rememberLastShop(user.uid,s.id);

 const photoHtml = safeImage(s.dp)?
  '<img class="profile-photo" src="'+s.dp+'" alt="Business profile" onclick="openProfileForEdit()" style="cursor:pointer;" title="Tap to edit Business Name, Photo & Bio">':
  '<div class="profile-placeholder" onclick="openProfileForEdit()" style="cursor:pointer;" title="Tap to edit Business Name, Photo & Bio">🏪</div>';

 document.getElementById("savedProfilePhoto").innerHTML=photoHtml;
 document.getElementById("savedProfileName").textContent=s.name||"";
 document.getElementById("dashboardCategory").textContent=(s.category||"")+" · Shop Registered";
 const bio=document.getElementById("savedProfileBio");bio.dataset.expanded="false";
 bio.textContent=(s.bio||"").slice(0,100)+(s.bio&&s.bio.length>100?"…":"");
 const offer=document.getElementById("sellerOffer");
 if(s.offer){offer.textContent="🎉 Offer: "+s.offer;offer.classList.remove("hidden")}else offer.classList.add("hidden");
 renderDashboardProducts();showSection("dashboard");watchOwnerFollowers();refreshCommissionAccount();renderShopOrdersList();
}

function openProductUpload(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));
 if(s&&commissionIsLocked(s)){alert("🔒 Shop Locked: Pay your Token ID bill in Wallet to unlock.");return;}
 if(!s){alert("Save your profile first.");showSection("registration");return}
 cancelProductEdit();renderMyProducts();document.getElementById("productSaveMessage").textContent="";
 showSection("productUpload");
}
function renderDashboardProducts(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));const box=document.getElementById("dashboardProducts");box.innerHTML="";
 if(!s||!s.products||!s.products.length)return;
 s.products.forEach(p=>{
  const row=document.createElement("div");row.className="item";
  row.innerHTML=makeImage(p.image,"📦")+'<div style="flex:1;min-width:0"><h3></h3><p class="price"></p><p class="qty"></p></div>';
  row.querySelector("h3").textContent=p.name;row.querySelector(".price").textContent="Rs. "+(Number(p.price)||0);
  row.querySelector(".qty").textContent="Quantity: "+(p.quantity||"Not specified");box.appendChild(row);
 });
}
function renderMyProducts(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));const box=document.getElementById("myProducts");box.innerHTML="";
 if(!s||!s.products||!s.products.length){box.innerHTML='<div class="panel">You have not added any products yet.</div>';return}
 s.products.forEach(p=>{
  const row=document.createElement("div");row.className="item";
  row.innerHTML=makeImage(p.image,"📦")+'<div style="flex:1;min-width:0"><h3></h3><p class="price"></p><p class="qty"></p><div class="product-tools"><button type="button" class="light edit-product">Edit / Update</button><button type="button" class="light delete-product">Delete</button></div></div>';
  row.querySelector("h3").textContent=p.name;row.querySelector(".price").textContent="Rs. "+(Number(p.price)||0);
  row.querySelector(".qty").textContent="Quantity: "+(p.quantity||"Not specified");
  row.querySelector(".edit-product").onclick=()=>editProduct(p.id);
  row.querySelector(".delete-product").onclick=()=>deleteProduct(p.id);box.appendChild(row);
 });
}
function editProduct(id){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));if(!s)return;
 const p=s.products.find(x=>x.id===id);if(!p)return;
 editingProductId=id;selectedProductImage="";
 document.getElementById("productImageFile").value="";
 document.getElementById("productName").value=p.name||"";
 document.getElementById("productPrice").value=p.price||"";
 document.getElementById("productQuantity").value=p.quantity||"";
 const preview=document.getElementById("productImagePreview");
 if(p.image){preview.src=p.image;preview.classList.remove("hidden")}else preview.classList.add("hidden");
 document.getElementById("productFormHeading").textContent="Update Product";
 document.getElementById("cancelProductEdit").classList.remove("hidden");
 document.getElementById("productForm").scrollIntoView({behavior:"smooth"});
}
function cancelProductEdit(){
 editingProductId=null;selectedProductImage="";
 document.getElementById("productForm").reset();
 document.getElementById("productImagePreview").classList.add("hidden");
 document.getElementById("productFormHeading").textContent="Upload Product";
 document.getElementById("cancelProductEdit").classList.add("hidden");
}

/* SAVE PRODUCT */
document.getElementById("productForm").addEventListener("submit",async function(e){
 e.preventDefault();
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user||user.isAnonymous||!currentSellerId){alert("Please sign in to your seller account again.");return}
 if(!sellerDb){alert("Seller database is unavailable. Please try again later.");return}
 const name=document.getElementById("productName").value.trim();
 const price=document.getElementById("productPrice").value;
 const quantity=document.getElementById("productQuantity").value.trim();
 if(!name||price===""){alert("Enter product name and price.");return}
 const saveButton=document.getElementById("saveProductButton");saveButton.disabled=true;saveButton.textContent="Saving...";
 const wasEditing=!!editingProductId;
 try{
  const sellerDocument=await sellerRef(currentSellerId).get();
  if(!sellerDocument.exists)throw new Error("Your seller profile was not found. Please save your profile first.");
  const sellerData=sellerDocument.data()||{};
  if((sellerData.ownerUid||sellerData.uid)!==user.uid)throw new Error("This shop does not belong to your signed-in seller account.");
  if(commissionIsLocked(sellerData))throw new Error("Shop locked: pay your Token ID bill in Wallet before uploading or updating products.");
  const sellerCategory=sellerData.category;
  if(!sellerCategory||!categories.some(c=>c.name===sellerCategory))throw new Error("Your seller category is missing or invalid. Please check your seller profile.");

  const productsRef=sellerDb.collection("products");let existingProduct=null;
  if(editingProductId){
   const oldProduct=await productsRef.doc(editingProductId).get();
   if(oldProduct.exists){
    existingProduct=oldProduct.data();
    if(String(existingProduct.sellerId)!==String(currentSellerId))throw new Error("This product does not belong to the selected shop.");
   }else throw new Error("This product no longer exists. Please refresh and try again.");
  }
  const productData={
   sellerId:String(currentSellerId),category:sellerCategory,name,price,quantity,
   image:selectedProductImage||(existingProduct?existingProduct.image||"":""),
   updatedAt:firebase.firestore.FieldValue.serverTimestamp()
  };
  if(editingProductId)await productsRef.doc(editingProductId).set(productData,{merge:true});
  else{productData.createdAt=firebase.firestore.FieldValue.serverTimestamp();await productsRef.add(productData)}
  await loadMyShops(user.uid);
  activeSeller=sellers.find(s=>String(s.id)===String(currentSellerId))||null;
  cancelProductEdit();renderMyProducts();renderDashboardProducts();
  document.getElementById("productSaveMessage").textContent=wasEditing?"Product updated successfully.":"Product saved successfully.";
 }catch(error){
  showError("Unable to save product",error);
  document.getElementById("productSaveMessage").textContent="Product was not saved: "+(error&&error.message?error.message:"Please try again.");
 }finally{saveButton.disabled=false;saveButton.textContent="Save Product"}
});

async function deleteProduct(id){
 const user=sellerAuth&&sellerAuth.currentUser;
 if(!user||user.isAnonymous||!currentSellerId){alert("Please sign in to your seller account again.");return}
 if(!sellerDb){alert("Seller database is unavailable.");return}
 const ok = await showCustomConfirm("Are you sure you want to delete this product?");
 if(!ok)return;
 try{
  const shopDoc=await sellerRef(currentSellerId).get();
  if(!shopDoc.exists)throw new Error("Shop profile not found.");
  const shopData=shopDoc.data()||{};
  if((shopData.ownerUid||shopData.uid)!==user.uid)throw new Error("This shop does not belong to your seller account.");
  const productRef=sellerDb.collection("products").doc(id);
  const productDoc=await productRef.get();
  if(!productDoc.exists)throw new Error("Product not found.");
  if(String(productDoc.data().sellerId)!==String(currentSellerId))throw new Error("This product does not belong to the selected shop.");
  await productRef.delete();
  await loadMyShops(user.uid);renderMyProducts();renderDashboardProducts();
 }catch(error){showError("Unable to delete product",error)}
}

/* SELLER LOGOUT */
async function logoutSeller(){
 if(!sellerAuth){alert("Seller login service is unavailable.");return}
 try{
  if(followCountUnsubscribe){followCountUnsubscribe();followCountUnsubscribe=null}
  if(commissionShopUnsubscribe){commissionShopUnsubscribe();commissionShopUnsubscribe=null}
  if(commissionPaymentUnsubscribe){commissionPaymentUnsubscribe();commissionPaymentUnsubscribe=null}
  stopCommissionCountdown();
  lastNotifiedOrderCount=null;
  allShopOrdersCache=[];
  currentSellerId=null;
  activeSeller=null;
  editingProfile=false;
  editingProductId=null;
  creatingNewShop=false;
  sellerRegistrationPending=false;
  closeSettings();
  closeMessenger();
  closeShopWallet();
  closeShopOrderList();
  closeCommissionToast();
  showSection("home");
  updateRoleUI();
 }catch(error){
  showError("Seller logout error",error);
 }
}

/* HELP BOX */
document.getElementById("complaintForm").addEventListener("submit",function(e){
 e.preventDefault();
 const message=document.getElementById("complaintText").value.trim();if(!message)return;
 try{
  complaints=JSON.parse(localStorage.getItem("sb_complaints")||"[]");
  complaints.push({text:message,date:new Date().toISOString()});
  localStorage.setItem("sb_complaints",JSON.stringify(complaints));
  this.reset();alert("Your message has been saved on this device.");
 }catch(error){alert("Unable to save your message.")}
});


categories.push(
 {name:"Mobile", svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="38" y="24" width="44" height="72" rx="7" fill="#0d5424"/><rect x="43" y="33" width="34" height="50" rx="2" fill="#ffffff"/><circle cx="60" cy="89" r="3" fill="#ffffff"/></svg>'},
 {name:"Medicine", svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><rect x="52" y="28" width="16" height="64" rx="4" fill="#0d5424"/><rect x="28" y="52" width="64" height="16" rx="4" fill="#0d5424"/></svg>'},
 {name:"Bird & Animal", svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><circle cx="42" cy="44" r="9" fill="#0d5424"/><circle cx="78" cy="44" r="9" fill="#0d5424"/><circle cx="29" cy="61" r="8" fill="#0d5424"/><circle cx="91" cy="61" r="8" fill="#0d5424"/><ellipse cx="60" cy="72" rx="20" ry="15" fill="#0d5424"/></svg>'},
 {name:"Fruit, Vegetables & Dry Food", svg:'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#0d5424" stroke-width="5.5"/><circle cx="46" cy="66" r="18" fill="#0d5424"/><circle cx="74" cy="62" r="16" fill="#0d5424"/><path d="M60 32 Q68 24 76 34" stroke="#0d5424" stroke-width="4" fill="none"/></svg>'}
);

/* HOME CATEGORIES */
renderCategories();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() {
    navigator.serviceWorker.register("./sw.js").catch(function(err) {
      console.warn("Service worker registration skipped:", err);
    });
  });
}



const categoryPhotoIds = {
  "Girl Fabric": "photo-1610030469983-98e550d6193c",
  "Boy Fabric": "photo-1598033129183-c4f50c736f10",
  "Baby Fabric": "photo-1519689680058-324335c77eba",
  "Grocery": "photo-1542838132-92c53300491e",
  "Shoes": "photo-1542291026-7eec264c27ff",
  "Bike": "photo-1558981806-ec527fa84c39",
  "Car": "photo-1494976388531-d1058494cdd8",
  "Store": "photo-1556740738-b6a63e27c4df",
  "Mart": "photo-1604719312566-8912e9c8a213",
  "Home Food": "photo-1547592180-85f173990554",
  "Shop": "photo-1556740738-b6a63e27c4df",
  "Accessories": "photo-1611930022073-b7a4ba5fcccd",
  "Furniture": "photo-1555041469-a586c61ea9bc",
  "Electric Plumber": "photo-1621905251189-08b45d6a269e",
  "Toys Gift Art": "photo-1566576912321-d58ddd7a6088",
  "Use Goods": "photo-1523275335684-37898b6baf30",
  "Used Goods": "photo-1523275335684-37898b6baf30",
  "Restaurant": "photo-1517248135467-4c7edcad34c4",
  "Company": "photo-1497366754035-f200968a6e72",
  "Cosmetic": "photo-1596462502278-27bfdc403348",
  "Cow Chicken Meat": "photo-1607623814075-e51df1bdc82f",
  "Mobile": "photo-1511707171634-5f897ff02aa9",
  "Medicine": "photo-1584308666744-24d5c474f2ae",
  "Bird & Animal": "photo-1450778869180-41d0601e046e",
  "Fruit, Vegetables & Dry Food": "photo-1610832958506-aa56368176cf"
};
categories.forEach(c => {
  const id = categoryPhotoIds[c.name];
  if (id) c.image = "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=1080&q=85";
});

function setBottomNavActive(key){
 document.querySelectorAll(".bottom-nav-btn").forEach(btn=>{
  btn.classList.toggle("active", btn.dataset.nav === key);
 });
}
function openBottomHelpBox(){
 closeSettings();
 showSection("complaint");
 setBottomNavActive("help");
}
function clearGlobalSearch(){
 const inp=document.getElementById("globalSearchInput");
 const panel=document.getElementById("globalSearchResults");
 if(inp)inp.value="";
 if(panel)panel.classList.add("hidden");
}
async function runGlobalSearch(){
 const inp=document.getElementById("globalSearchInput");
 const panel=document.getElementById("globalSearchResults");
 const box=document.getElementById("globalSearchItems");
 const heading=document.getElementById("globalSearchHeading");
 if(!inp||!panel||!box)return;
 const q=inp.value.trim().toLowerCase();
 if(!q){panel.classList.add("hidden");return;}
 if(!sellers.length && db){
  try{await loadAllSellers();}catch(e){}
 }
 const matchedCats=categories.filter(c=>c.name.toLowerCase().includes(q));
 const matchedShops=sellers.filter(s=>!commissionIsLocked(s)&&(
  (s.name||"").toLowerCase().includes(q)||
  (s.bio||"").toLowerCase().includes(q)||
  (s.category||"").toLowerCase().includes(q)||
  (s.products||[]).some(p=>(p.name||"").toLowerCase().includes(q))
 ));
 box.innerHTML="";
 heading.textContent='Search Results for "'+inp.value.trim()+'" ('+(matchedCats.length+matchedShops.length)+')';
 matchedCats.forEach(c=>{
  const row=document.createElement("div");row.className="item";
  row.innerHTML='<div class="avatar">📁</div><div style="flex:1;min-width:0"><h3></h3><p>Folder / Category</p></div><button type="button" class="green">Open</button>';
  row.querySelector("h3").textContent=c.name;
  row.querySelector("button").onclick=()=>showCategory(c.name);
  box.appendChild(row);
 });
 matchedShops.forEach(s=>{
  const row=document.createElement("div");row.className="item";
  row.innerHTML=makeImage(s.dp,"🏪")+'<div style="flex:1;min-width:0"><h3></h3><p></p></div><button type="button" class="green">View</button>';
  row.querySelector("h3").textContent=s.name||"Shop";
  row.querySelector("p").textContent="Folder: "+(s.category||"")+" · "+((s.products||[]).length)+" products";
  row.querySelector("button").onclick=()=>showSeller(s.id);
  box.appendChild(row);
 });
 if(!matchedCats.length && !matchedShops.length){
  box.innerHTML='<p class="note">No matching folders, shops, or products found.</p>';
 }
 panel.classList.remove("hidden");
}
