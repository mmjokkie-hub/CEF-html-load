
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
 if(form)form.addEventListener('submit',e=>{e.preventDefault();if(!password.value){if(message)message.textContent='Enter your password.';return;}if(window.cef&&typeof window.cef.emit==='function'){if(message)message.textContent='Checking account...';window.cef.emit('account_login_submit','h'+Array.from(new TextEncoder().encode(password.value)).map(v=>v.toString(16).padStart(2,'0')).join(''));}else if(message)message.textContent='CEF connection is unavailable.';});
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
   login.classList.remove('is-visible');login.setAttribute('aria-hidden','true');
   reg.classList.add('is-visible');reg.setAttribute('aria-hidden','false');
   accountFields.hidden=false;profileFields.hidden=true;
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
   if(password.value!==confirm.value){passMessage.textContent='Your passwords do not match.';return;}
   passMessage.textContent='Creating your account...';
   if(window.cef&&typeof window.cef.emit==='function'){
     const hex='h'+Array.from(new TextEncoder().encode(password.value)).map(v=>v.toString(16).padStart(2,'0')).join('');
     window.cef.emit('account_register_submit',hex);
   }else passMessage.textContent='CEF connection is unavailable.';
 });
 byId('backToAccount').addEventListener('click',()=>{
   profileFields.hidden=true;accountFields.hidden=false;
 });
 document.querySelectorAll('.gender-choice').forEach(button=>button.addEventListener('click',()=>{
   gender=Number(button.dataset.gender);
   document.querySelectorAll('.gender-choice').forEach(item=>item.classList.toggle('selected',item===button));
 }));
 bio.addEventListener('input',()=>bioCount.textContent=String(bio.value.length));
 byId('finishRegistration').addEventListener('click',()=>{profileMessage.textContent='Character setup will open in the game after you save your recovery code.';});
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
 byId('submitNewPassword').addEventListener('click',()=>{if(newPassword.value.length<6||newPassword.value.length>32){resetMessage.textContent='Password must be between 6 and 32 characters.';return;}if(newPassword.value!==confirm.value){resetMessage.textContent='Your passwords do not match.';return;}resetMessage.textContent='Sending password reset request...';if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('account_recovery_reset','h'+Array.from(new TextEncoder().encode(newPassword.value)).map(v=>v.toString(16).padStart(2,'0')).join(''));else resetMessage.textContent='New password is ready for server integration.';});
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

// Server-to-page CEF callbacks. All credentials and recovery validation remain in Pawn.
(function(){
 if(!window.cef||typeof window.cef.on!=='function')return;
 const byId=id=>document.getElementById(id);
 function hide(id){const n=byId(id);if(n){n.classList.remove('is-visible');n.setAttribute('aria-hidden','true');}}
 function show(id){const n=byId(id);if(n){n.classList.add('is-visible');n.setAttribute('aria-hidden','false');}}
 window.cef.on('auth_state',(isRegister,name,error)=>{
   const n=byId('registerPlayerName');if(n)n.textContent=name||'PLAYER';
   if(isRegister){hide('loginScreen');show('registerScreen');}
   else{hide('registerScreen');show('loginScreen');}
   const m=byId('formMessage');if(m)m.textContent=error||'';
 });
 window.cef.on('auth_error',message=>{const m=byId('formMessage');if(m)m.textContent=message||'Request failed.';const r=byId('registerPasswordMessage');if(r)r.textContent=message||'';});
 window.cef.on('recovery_show_code',code=>{hide('loginScreen');hide('registerScreen');byId('oneTimeRecoveryCode').textContent=code||'----------';show('recoveryCodeScreen');});
 window.cef.on('recovery_code_accepted',()=>window.SRP_RecoveryCodeAccepted&&window.SRP_RecoveryCodeAccepted());
 window.cef.on('recovery_failed',message=>window.SRP_RecoveryFailed&&window.SRP_RecoveryFailed(message));
 window.cef.on('recovery_reset_failed',message=>window.SRP_RecoveryResetFailed&&window.SRP_RecoveryResetFailed(message));
 window.cef.on('recovery_reset_submitted',()=>{const m=byId('resetMessage');if(m)m.textContent='Saving your new password...';});
 window.cef.on('account_banned',(duration,reason)=>{hide('loginScreen');hide('registerScreen');window.SRP_ShowBan&&window.SRP_ShowBan(duration,reason);});
})();
