const firebaseConfig={
 apiKey:"AIzaSyD1q478zLS8BKOaN6ySTid7QW1es4No92I",
 authDomain:"sassta-bazar.firebaseapp.com",
 projectId:"sassta-bazar",
 storageBucket:"sassta-bazar.firebasestorage.app",
 messagingSenderId:"553784080865",
 appId:"1:553784080865:web:192885a48a80f075cbfaa0"
};

let auth=null,sellerAuth=null,db=null,sellerDb=null;
let googleProvider=null,facebookProvider=null,sellerGoogleProvider=null,sellerFacebookProvider=null;
let firebaseReady=false;
let persistenceReady=Promise.resolve(),sellerPersistenceReady=Promise.resolve();

function formatAuthError(provider,error){
 const code=error&&error.code?error.code:"";
 if(code==="auth/popup-blocked")return "Popup block ho gaya tha. Browser mein popups allow karke dobara "+provider+" login try karein.";
 if(code==="auth/popup-closed-by-user"||code==="auth/cancelled-popup-request")return "Login window band ho gayi thi. Dobara "+provider+" par tap karein.";
 if(code==="auth/account-exists-with-different-credential")return "Yeh email pehle doosre method se registered hai. Usi method se sign in karein.";
 if(code==="auth/unauthorized-domain")return "Yeh domain Firebase Authorized domains mein add nahi hai.";
 if(code==="auth/operation-not-allowed")return provider+" sign-in Firebase Authentication mein enable nahi hai.";
 if(code==="auth/network-request-failed")return "Internet connection ka masla hai. Dobara try karein.";
 if(code==="permission-denied")return "Firebase Rules aapke shop data ko block kar rahe hain.";
 return (error&&error.message)||"Please try again.";
}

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
  facebookProvider.addScope("public_profile");
  facebookProvider.setCustomParameters({display:"popup"});

  sellerGoogleProvider=new firebase.auth.GoogleAuthProvider();
  sellerGoogleProvider.setCustomParameters({prompt:"select_account"});
  sellerFacebookProvider=new firebase.auth.FacebookAuthProvider();
  sellerFacebookProvider.addScope("email");
  sellerFacebookProvider.addScope("public_profile");
  sellerFacebookProvider.setCustomParameters({display:"popup"});

  firebaseReady=true;
  persistenceReady=auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
  sellerPersistenceReady=sellerAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
 }
}catch(e){console.error("Firebase init failed:",e);}

const categoryNames=[
 "Girl Fabric","Boy Fabric","Baby Fabric","Grocery","Shoes","Bike","Car","Store",
 "Mart","Home Food","Shop","Accessories","Furniture","Electric Plumber","Toys Gift Art","Used Goods",
 "Restaurant","Company","Cosmetic","Cow Chicken Meat","Mobile Laptop Computer","Medicine","Bird & Animal","Fruit, Vegetables & Dry Food"
];

const categoryPhotoIds={
 "Girl Fabric":"photo-1610030469983-98e550d6193c",
 "Boy Fabric":"photo-1598033129183-c4f50c736f10",
 "Baby Fabric":"photo-1519689680058-324335c77eba",
 "Grocery":"photo-1542838132-92c53300491e",
 "Shoes":"photo-1542291026-7eec264c27ff",
 "Bike":"photo-1558981806-ec527fa84c39",
 "Car":"photo-1494976388531-d1058494cdd8",
 "Store":"photo-1556740738-b6a63e27c4df",
 "Mart":"photo-1604719312566-8912e9c8a213",
 "Home Food":"photo-1547592180-85f173990554",
 "Shop":"photo-1556740738-b6a63e27c4df",
 "Accessories":"photo-1611930022073-b7a4ba5fcccd",
 "Furniture":"photo-1555041469-a586c61ea9bc",
 "Electric Plumber":"photo-1621905251189-08b45d6a269e",
 "Toys Gift Art":"photo-1566576912321-d58ddd7a6088",
 "Used Goods":"photo-1523275335684-37898b6baf30",
 "Restaurant":"photo-1517248135467-4c7edcad34c4",
 "Company":"photo-1497366754035-f200968a6e72",
 "Cosmetic":"photo-1596462502278-27bfdc403348",
 "Cow Chicken Meat":"photo-1607623814075-e51df1bdc82f",
 "Mobile Laptop Computer":"photo-1511707171634-5f897ff02aa9",
 "Medicine":"photo-1584308666744-24d5c474f2ae",
 "Bird & Animal":"photo-1450778869180-41d0601e046e",
 "Fruit, Vegetables & Dry Food":"photo-1610832958506-aa56368176cf"
};

const categories=categoryNames.map(name=>({
 name,
 image:"https://images.unsplash.com/"+categoryPhotoIds[name]+"?auto=format&fit=crop&w=1080&q=85"
}));

function renderCategories(){
 const box=document.getElementById("categories");
 if(!box)return;
 box.innerHTML="";
 categories.forEach(c=>{
  const b=document.createElement("button");b.type="button";b.className="category";
  const pic=document.createElement("div");pic.className="catpic";
  const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt=c.name+" photo";img.src=c.image;
  img.onerror=()=>{img.onerror=null;img.src="https://placehold.co/900x600/eaf4ee/146c43?text="+encodeURIComponent(c.name)};
  pic.appendChild(img);
  const title=document.createElement("strong");title.textContent=c.name;
  b.append(pic,title);
  if(typeof showCategory==="function")b.onclick=()=>showCategory(c.name);
  box.appendChild(b);
 });
 const regSel=document.getElementById("regCategory");
 if(regSel)regSel.innerHTML=categories.map(c=>'<option value="'+c.name+'">'+c.name+'</option>').join("");
 if(typeof renderRegistrationCategories==="function")renderRegistrationCategories();
}

async function customerLogin(provider){
 const message=document.getElementById("customerLoginMessage");
 const googleButton=document.getElementById("customerGoogleButton");
 const facebookButton=document.getElementById("customerFacebookButton");
 if(!auth||!firebaseReady){message.textContent="Login service is unavailable.";return;}
 googleButton.disabled=true;facebookButton.disabled=true;
 message.textContent="Opening "+provider+" sign-in...";
 try{
  await persistenceReady;
  let result;
  if(provider==="Google")result=await auth.signInWithPopup(googleProvider);
  else if(provider==="Facebook")result=await auth.signInWithPopup(facebookProvider);
  else throw new Error("Please choose Google or Facebook.");
  if(!result||!result.user)throw new Error("Login was not completed.");
  if(typeof routeCustomerUser==="function")await routeCustomerUser(result.user);
 }catch(error){
  console.error("Customer "+provider+" login error:",error);
  message.textContent=provider+" login failed: "+formatAuthError(provider,error);
  if(typeof showSection==="function")showSection("customerLogin");
 }finally{googleButton.disabled=false;facebookButton.disabled=false;}
}

renderCategories();
