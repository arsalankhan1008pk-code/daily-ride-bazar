function showSection(id){
 ["customerLogin","customerRegistration","home","registrationCategory","shopChooser","listing","detail","login","registration","dashboard","productUpload","complaint"].forEach(s=>{
  document.getElementById(s).classList.toggle("hidden",s!==id);
 });
 document.getElementById("headerBack").style.display=id==="home"?"none":"block";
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
function searchAllShopsProducts(){
 const q=(document.getElementById("homeSearchInput").value||"").trim();
 if(!q){document.getElementById("homeSearchInput").focus();return}
 activeCategory="ALL";
 document.getElementById("sellerSearch").value=q;
 document.getElementById("listTitle").textContent="Search Results";
 document.getElementById("sellerList").innerHTML='<div class="panel">Searching shops and products...</div>';
 showSection("listing");
 loadAllSellers().then(()=>renderSellerList(q)).catch(error=>showError("Unable to search shops or products",error));
}
document.getElementById("homeSearchInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();searchAllShopsProducts()}});
document.getElementById("sellerSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();runSearch()}});

async function startCategoryRegistration(){
 closeSettings();resetRegistration();
 creatingNewShop=true;currentSellerId=null;editingProfile=false;sellerRegistrationPending=true;
 document.getElementById("regCategory").value=activeCategory;
 document.getElementById("registrationHeading").textContent="Shop Registration";
 document.getElementById("loginMessage").textContent="Continue with Gmail or create/login with mobile number and password to register your shop.";
 showSection("login");
}

/* RENDER PUBLIC SELLER LIST */
function renderSellerList(query){
 const term=(query||"").trim().toLowerCase();
 const found=sellers.filter(s=>!commissionIsLocked(s)&&(activeCategory==="ALL"||s.category===activeCategory)&&(!term||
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
  const presence=document.createElement("div");presence.innerHTML=shopPresenceLabel(s);el.querySelector("div[style]")?.appendChild(presence);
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
 const presenceLine=document.createElement("div");presenceLine.className="shop-presence-line";presenceLine.innerHTML=shopPresenceLabel(s);d.appendChild(presenceLine);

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
  const row=document.createElement("div");row.className="item product-display";
  row.innerHTML=makeImage(p.image,"📦")+'<div style="flex:1;min-width:0"><h3></h3><p class="price"></p><p class="qty"></p></div><button type="button" class="green" style="font-size:12px;padding:7px 10px;">Add to Cart</button>';
  row.querySelector("h3").textContent=p.name||"";
  row.querySelector(".price").textContent="Rs. "+(Number(p.price)||0);
  row.querySelector(".qty").textContent="Quantity: "+(p.quantity||"Not specified");
  row.querySelector("button").onclick=()=>addToCart(p,s);
  addProductExtras(row.children[1],p,true);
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
  const pictureButton=document.querySelector("#messengerExtra .messenger-options button:nth-child(2)");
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
 if(!user||user.isAnonymous){document.getElementById("regMessage").textContent="Please sign in with Gmail or mobile/password first.";showSection("login");return}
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

async function setShopPresence(shopId,isOnline){
 if(!db||!shopId)return;
 try{
  await db.collection("sellers").doc(String(shopId)).set({online:!!isOnline,presenceUpdatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
 }catch(error){console.warn("Shop online status could not be saved; Firestore rules may need updating.",error)}
}
function shopPresenceLabel(shop){
 return shop&&shop.online?'<span class="shop-presence online">● Online</span>':'<span class="shop-presence offline">● Offline</span>';
}

function showDashboard(){
 const s=sellers.find(x=>String(x.id)===String(currentSellerId));
 if(!s){showSection("home");return}
 setShopPresence(s.id,true);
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
  addProductExtras(row.children[1],p,false);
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
 if(shopLoginNoticeUnsubscribe){shopLoginNoticeUnsubscribe();shopLoginNoticeUnsubscribe=null;}
 if(!sellerAuth){alert("Seller login service is unavailable.");return}
 try{
  if(followCountUnsubscribe){followCountUnsubscribe();followCountUnsubscribe=null}
  if(commissionShopUnsubscribe){commissionShopUnsubscribe();commissionShopUnsubscribe=null}
  if(commissionPaymentUnsubscribe){commissionPaymentUnsubscribe();commissionPaymentUnsubscribe=null}
  stopCommissionCountdown();
  if(currentSellerId)await setShopPresence(currentSellerId,false);
  await sellerAuth.signOut();
  document.getElementById("sellerMobileForm").reset();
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

/* PRODUCT CONTACT + LIKE / DISLIKE */
function addProductExtras(box,product,canVote){
 if(!box)return;
 if(product.contact){
  const link=document.createElement("a");link.className="product-contact";
  link.href="tel:"+String(product.contact).replace(/[^\d+]/g,"");
  link.textContent="📞 "+product.contact;
  box.appendChild(link);
 }
 if(!db||!product.id)return;
 const bar=document.createElement("div");bar.className="product-tools";
 const like=document.createElement("button"),dislike=document.createElement("button");
 [like,dislike].forEach(b=>{b.type="button";b.className="light reaction";b.disabled=!canVote;bar.appendChild(b)});
 like.textContent="👍 …";dislike.textContent="👎 …";
 box.appendChild(bar);
 const votes=db.collection("products").doc(String(product.id)).collection("reactions");
 let mine=0;
 async function refresh(){
  const snap=await votes.get();
  let up=0,down=0;mine=0;
  const uid=auth&&auth.currentUser?auth.currentUser.uid:"";
  snap.forEach(doc=>{
   const v=(doc.data()||{}).value;
   if(v===1)up++;else if(v===-1)down++;
   if(doc.id===uid)mine=v;
  });
  like.textContent="👍 "+up;dislike.textContent="👎 "+down;
  like.classList.toggle("active",mine===1);dislike.classList.toggle("active",mine===-1);
 }
 async function vote(value){
  const user=auth&&auth.currentUser;
  if(!user){alert("Like ya dislike ke liye pehle login karein.");showSection("customerLogin");return}
  like.disabled=dislike.disabled=true;
  try{
   await refresh();
   if(mine===value)await votes.doc(user.uid).delete();
   else await votes.doc(user.uid).set({value});
   await refresh();
  }catch(error){showError("Like save nahi hua",error)}
  finally{like.disabled=dislike.disabled=false}
 }
 like.onclick=()=>vote(1);dislike.onclick=()=>vote(-1);
 refresh().catch(error=>{console.warn("Reactions could not load:",error);like.textContent="👍";dislike.textContent="👎"});
}

/* CUSTOMER LOGOUT */
async function logoutCustomer(){
 if(!auth||!auth.currentUser){closeSettings();alert("Aap customer account mein login nahi hain.");return}
 try{
  closeSettings();closeMessenger();closeCartModal();
  await auth.signOut();
  customerCart=[];pendingCustomerAction=null;updateCartBadge();
  document.getElementById("customerMobileForm").reset();
  showSection("home");
  alert("Logout ho gaya.");
 }catch(error){showError("Logout nahi hua",error)}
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

/* HOME CATEGORIES */
renderCategories();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() {
    navigator.serviceWorker.register("./sw.js").catch(function(err) {
      console.warn("Service worker registration skipped:", err);
    });
  });
}


// Show/Hide password control for customer and seller mobile login forms
(function addPasswordVisibilityToggle(){
  function setupPasswordFields(){
    document.querySelectorAll('input[type="password"]').forEach(function(input){
      if(input.dataset.eyeToggleAdded) return;
      input.dataset.eyeToggleAdded='1';
      var wrap=document.createElement('div'); wrap.className='password-eye-wrap';
      input.parentNode.insertBefore(wrap,input); wrap.appendChild(input);
      var btn=document.createElement('button'); btn.type='button'; btn.className='password-eye-btn'; btn.textContent='Show'; btn.setAttribute('aria-label','Show password');
      btn.addEventListener('click',function(){
        var visible=input.type==='password'; input.type=visible?'text':'password';
        btn.textContent=visible?'Hide':'Show'; btn.setAttribute('aria-label',visible?'Hide password':'Show password');
      });
      wrap.appendChild(btn);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setupPasswordFields); else setupPasswordFields();
})();
