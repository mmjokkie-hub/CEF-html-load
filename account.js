
(function(){
 const byId=id=>document.getElementById(id);
 const welcome=byId('welcomeScreen'), login=byId('loginScreen');
 const start=byId('getStarted'), back=byId('backButton');
 const password=byId('password'), toggle=byId('togglePassword');
 const form=byId('loginForm'), message=byId('formMessage');
 const particles=byId('particles'), loginParticles=byId('loginParticles');
 function addParticles(target,count){
   if(!target)return;
   for(let i=0;i<count;i++){
     const p=document.createElement('span');p.className='particle';
     p.style.setProperty('--left',(Math.random()*100)+'%');
     p.style.setProperty('--duration',(8+Math.random()*13)+'s');
     p.style.setProperty('--delay',(-Math.random()*18)+'s');target.appendChild(p);
   }
 }
 addParticles(particles,34);addParticles(loginParticles,20);

 // Start the loader independently of optional UI effects.
 const label=byId('loadingPercent'),fill=byId('ringProgress'),ring=byId('loaderRing');
 const status=byId('loadingStatus'),hint=byId('hint');
 let progress=0;
 const circumference=2*Math.PI*52;
 if(fill){fill.style.strokeDasharray=String(circumference);fill.style.strokeDashoffset=String(circumference);}
 function tick(){
   progress=Math.min(100,progress+1);
   if(label)label.textContent=progress+'%';
   if(fill)fill.style.strokeDashoffset=String(circumference-(progress/100*circumference));
   if(ring)ring.setAttribute('aria-valuenow',String(progress));
   if(status){
     const stages=[[0,'Preparing your world...'],[28,'Loading roleplay environment...'],[57,'Preparing player experience...'],[82,'Almost ready...'],[100,'Welcome to Survival Roleplay.']];
     let current=stages[0][1];for(const stage of stages){if(progress>=stage[0])current=stage[1];}
     status.textContent=current;
   }
   if(progress>=100){
     if(start){start.disabled=false;start.classList.remove('is-hidden');start.classList.add('is-ready');}
     if(hint)hint.textContent='TAP TO ENTER THE WORLD';
     return;
   }
   setTimeout(tick,120);
 }
 // Explicitly initialize at zero, then begin advancing.
 if(label)label.textContent='0%';
 setTimeout(tick,120);

 function openLogin(){
   if(welcome)welcome.style.display='none';
   if(login){login.classList.add('is-visible');login.setAttribute('aria-hidden','false');}
   if(password)setTimeout(()=>password.focus(),350);
   if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_welcome_continue','');
 }
 function closeLogin(){
   if(login){login.classList.remove('is-visible');login.setAttribute('aria-hidden','true');}
   if(welcome)welcome.style.display='flex';
 }
 if(start)start.addEventListener('click',openLogin);
 if(back)back.addEventListener('click',closeLogin);
 if(toggle&&password)toggle.addEventListener('click',()=>{
   const show=password.type==='password';password.type=show?'text':'password';toggle.textContent=show?'HIDE':'SHOW';
 });
 if(form)form.addEventListener('submit',e=>{
   e.preventDefault();
   const auth=window.srpAuthState||{};
   if(auth.isRegister===true){if(message)message.textContent='No account yet. Tap Create account.';return;}
   const value=password?password.value:'';
   if(value.length<1||value.length>32){if(message)message.textContent='Enter your account password (maximum 32 characters).';return;}
   if(!window.cef||typeof window.cef.emit!=='function'){
     if(message)message.textContent='Unable to reach the game server interface. Please reconnect.';
     return;
   }
   // The Pawn bridge expects: 'h' followed by the password bytes as hex.
   // Hex encoding keeps spaces and punctuation intact in CEF event arguments.
   const bytes=new TextEncoder().encode(value);
   let hex='';
   for(const byte of bytes)hex+=byte.toString(16).padStart(2,'0');
   if(message)message.textContent='Checking password with the server...';
   window.cef.emit('auth_send','h'+hex);
 });
 // Recovery screen is wired in the dedicated recovery module below.
 // Do not attach a placeholder click handler here.
})();


// Registration: password/account details first, then character profile.
(function(){
 const byId=id=>document.getElementById(id);
 const login=byId('loginScreen'),reg=byId('registerScreen');
 const open=byId('openRegister'),back=byId('registerBack');
 const accountFields=byId('registerAccountFields'),profileFields=byId('registerProfileFields');
 const password=byId('registerPassword'),confirm=byId('confirmPassword');
 const passMessage=byId('registerPasswordMessage'),age=byId('characterAge');
 const bio=byId('characterBio'),bioCount=byId('bioCount'),profileMessage=byId('profileMessage');
 let gender=0;
 function showRegister(){
   const auth=window.srpAuthState||{};
   if(auth.isRegister===false){
     const msg=byId('formMessage');if(msg)msg.textContent='You already have an account. Log in.';
     return;
   }
   login.classList.remove('is-visible');login.setAttribute('aria-hidden','true');
   reg.classList.add('is-visible');reg.setAttribute('aria-hidden','false');
   accountFields.hidden=false;profileFields.hidden=true;
   const who=byId('registerPlayerName');if(who&&auth.name)who.textContent=auth.name;
   if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_register_open','');
 }
 function showLogin(){
   reg.classList.remove('is-visible');reg.setAttribute('aria-hidden','true');
   login.classList.add('is-visible');login.setAttribute('aria-hidden','false');
 }
 open.addEventListener('click',showRegister);back.addEventListener('click',showLogin);
 byId('toggleRegisterPassword').addEventListener('click',()=>{
   const show=password.type==='password';password.type=show?'text':'password';
   byId('toggleRegisterPassword').textContent=show?'HIDE':'SHOW';
 });
 byId('continueRegistration').addEventListener('click',()=>{
   if(password.value.length<6||password.value.length>32){passMessage.textContent='Password must be between 6 and 32 characters.';return;}
   passMessage.textContent='';
   accountFields.hidden=true;profileFields.hidden=false;
 });
 byId('backToAccount').addEventListener('click',()=>{
   profileFields.hidden=true;accountFields.hidden=false;
 });
 document.querySelectorAll('.gender-choice').forEach(button=>button.addEventListener('click',()=>{
   gender=Number(button.dataset.gender);
   document.querySelectorAll('.gender-choice').forEach(item=>item.classList.toggle('selected',item===button));
   if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_register_gender',String(gender));
 }));
 bio.addEventListener('input',()=>bioCount.textContent=String(bio.value.length));
 byId('finishRegistration').addEventListener('click',()=>{
   const n=Number(age.value);
   if(!Number.isInteger(n)||n<18||n>80){profileMessage.textContent='Age must be between 18 and 80.';return;}
   // the server creates the account and shows the real recovery code
   profileMessage.textContent='Creating your account...';
   const hex=t=>Array.from(new TextEncoder().encode(t),x=>x.toString(16).padStart(2,'0')).join('');
   if(window.srpProfileOnly){window.cef.emit('account_profile_submit',n+';'+gender+';'+hex(bio.value));return;}
   if(window.cef&&typeof window.cef.emit==='function')
     window.cef.emit('account_register_submit','h'+hex(password.value)+';'+n+';'+gender+';'+hex(bio.value));
 });
})();


// Account recovery flow.
(function(){
 const byId=id=>document.getElementById(id);
 const login=byId('loginScreen'),screen=byId('recoveryScreen'),open=byId('forgotButton');
 if(!login||!screen||!open)return;
 const back=byId('recoveryBack'),codeStage=byId('recoveryCodeStage'),resetStage=byId('resetPasswordStage'),successStage=byId('recoverySuccessStage');
 const code=byId('recoveryCodeInput'),codeMessage=byId('recoveryMessage');
 const newPassword=byId('newPassword'),confirm=byId('confirmNewPassword'),resetMessage=byId('resetMessage');
 function showRecovery(){login.classList.remove('is-visible');login.setAttribute('aria-hidden','true');screen.classList.add('is-visible');screen.setAttribute('aria-hidden','false');codeStage.hidden=false;resetStage.hidden=true;successStage.hidden=true;code.value='';codeMessage.textContent='';}
 function showLogin(){screen.classList.remove('is-visible');screen.setAttribute('aria-hidden','true');login.classList.add('is-visible');login.setAttribute('aria-hidden','false');}
 open.addEventListener('click',showRecovery);back.addEventListener('click',showLogin);
 code.addEventListener('input',()=>{code.value=code.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);});
 byId('verifyRecoveryCode').addEventListener('click',()=>{if(code.value.length!==10){codeMessage.textContent='Enter the complete 10-character recovery code.';return;}codeMessage.textContent='Checking recovery code...';if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_recovery_verify',code.value);else codeMessage.textContent='Recovery code is ready for server verification.';});
 byId('toggleNewPassword').addEventListener('click',()=>{const show=newPassword.type==='password';newPassword.type=show?'text':'password';byId('toggleNewPassword').textContent=show?'HIDE':'SHOW';});
 byId('backToRecoveryCode').addEventListener('click',()=>{resetStage.hidden=true;codeStage.hidden=false;});
 byId('submitNewPassword').addEventListener('click',()=>{if(newPassword.value.length<6||newPassword.value.length>32){resetMessage.textContent='Password must be between 6 and 32 characters.';return;}if(newPassword.value!==confirm.value){resetMessage.textContent='Your passwords do not match.';return;}resetMessage.textContent='Sending password reset request...';if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_recovery_reset',JSON.stringify({code:code.value,password:newPassword.value}));else resetMessage.textContent='New password is ready for server integration.';});
 byId('recoveryDone').addEventListener('click',showLogin);
 window.SRP_RecoveryCodeAccepted=function(){codeStage.hidden=true;resetStage.hidden=false;successStage.hidden=true;};
 window.SRP_RecoveryFailed=function(message){codeMessage.textContent=message||'That recovery code could not be verified.';};
 window.SRP_RecoveryCompleted=function(){codeStage.hidden=true;resetStage.hidden=true;successStage.hidden=false;};
 window.SRP_RecoveryResetFailed=function(message){resetMessage.textContent=message||'Password reset failed. Please try again.';};
})();

// One-time code display: Pawn must call this only after Acc_OnRegistered has succeeded.
(function(){
 const screen=document.getElementById('recoveryCodeScreen');
 const codeNode=document.getElementById('oneTimeRecoveryCode');
 const message=document.getElementById('recoveryCodeMessage');
 const copy=document.getElementById('copyRecoveryCode');
 function closeCodeScreen(){
   screen.classList.remove('is-visible');screen.setAttribute('aria-hidden','true');
 }
 window.SRP_ShowRecoveryCode=function(code){
   if(typeof code!=='string'||code.length!==10)return;
   codeNode.textContent=code;
   message.textContent='';
   screen.classList.add('is-visible');screen.setAttribute('aria-hidden','false');
 };
 copy.addEventListener('click',async()=>{
   const value=codeNode.textContent;
   try{
     if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(value);message.textContent='Recovery code copied.';}
     else{message.textContent='Select and copy the code above.';}
   }catch(e){message.textContent='Select and copy the code above.';}
 });
 document.getElementById('savedRecoveryCode').addEventListener('click',()=>{
   closeCodeScreen();
   if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_recovery_code_saved','');
 });
})();

// TEST recovery code screen handlers (real code will come from Pawn during integration).
(function(){
 const screen=document.getElementById('recoveryCodeScreen');
 const code=document.getElementById('oneTimeRecoveryCode');
 const message=document.getElementById('recoveryCodeMessage');
 document.getElementById('copyRecoveryCode').addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(code.textContent);message.textContent='Code copied.';}
   catch(e){message.textContent='Please select and copy the code.';}
 });
 document.getElementById('savedRecoveryCode').addEventListener('click',()=>{
   screen.classList.remove('is-visible');screen.setAttribute('aria-hidden','true');
   if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_recovery_code_saved','');
 });
})();

// Notify the Pawn bridge that the CEF page has loaded. Without this handshake
// the server's 20-second AW_Fallback timer would destroy the browser.
window.addEventListener('load',function(){
  if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('auth_ready','');
});

// Banned account display. Pawn supplies the exact duration and reason from Acc_ShowBan.
(function(){
 const screen=document.getElementById('banScreen');
 const duration=document.getElementById('banDuration');
 const reason=document.getElementById('banReason');
 function safeText(value,fallback){return typeof value==='string'&&value.length?value:fallback;}
 window.SRP_ShowBan=function(banDuration,banReason){
   duration.textContent=safeText(banDuration,'PERMANENTLY');
   reason.textContent=safeText(banReason,'No reason was provided.');
   screen.classList.add('is-visible');screen.setAttribute('aria-hidden','false');
 };
 document.getElementById('banAcknowledge').addEventListener('click',()=>{
   screen.classList.remove('is-visible');screen.setAttribute('aria-hidden','true');
   if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_ban_acknowledged','');
 });
})();

// Remember the server's account state, but never navigate automatically.
// Navigation is controlled only by the player's Login / Create account taps.
(function(){
 const byId=id=>document.getElementById(id);
 const c=byId('confirmPassword'); if(c){const box=c.closest('label')||c; box.style.display='none';}
 window.srpAuthState={isRegister:null,name:''};
 if(!window.cef||typeof window.cef.on!=='function')return;
 window.cef.on('auth_state',function(isRegister,name,error){
   const state=window.srpAuthState||(window.srpAuthState={isRegister:null,name:''});
   state.isRegister=Number(isRegister)===1;
   state.name=String(name||'');
   const text=String(error||'').replace(/\\{[0-9A-Fa-f]{6}\\}/g,'').trim();
   const who=byId('registerPlayerName');if(who&&state.name)who.textContent=state.name;
   if(!text)return;
   // Keep the currently displayed form open and show the server error there.
   const reg=byId('registerScreen'),login=byId('loginScreen');
   if(reg&&reg.classList.contains('is-visible')){
     const msg=byId('registerPasswordMessage');if(msg)msg.textContent=text;
   }else{
     const msg=byId('formMessage');if(msg)msg.textContent=text;
   }
 });
})();

// Real recovery code from the server, and the profile step for old accounts.
(function(){
 const byId=id=>document.getElementById(id);
 if(!window.cef||typeof window.cef.on!=='function')return;
 const show=(id,on)=>{const el=byId(id);if(!el)return;el.classList.toggle('is-visible',on);el.setAttribute('aria-hidden',on?'false':'true');};
 window.cef.on('auth_code',function(code){
   byId('oneTimeRecoveryCode').textContent=String(code);
   show('registerScreen',false);show('recoveryCodeScreen',true);
 });
 window.cef.on('auth_profile',function(name){
   window.srpProfileOnly=true;
   ['welcomeScreen','loginScreen'].forEach(id=>show(id,false));show('registerScreen',true);
   byId('registerAccountFields').hidden=true;byId('registerProfileFields').hidden=false;
   ['backToAccount','registerBack'].forEach(id=>{const b=byId(id);if(b)b.style.display='none';});
   const who=byId('registerPlayerName');if(who)who.textContent=name;
 });
})();
