(() => {
 let token=null,idleTimer=null,pending=null,lastActivity=Date.now();
 const $=id=>document.getElementById(id);
 window.addEventListener('keydown',event=>{if(event.code==='F10'||(event.ctrlKey&&event.code==='KeyM'))event.preventDefault();});
 const heldArrows=new Set();
 function moveFocus(direction){
  const scope=$('confirm-dialog').open?$('confirm-dialog'):document;
  const controls=[...scope.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')]
   .filter(element=>!element.matches(':disabled')&&element.tabIndex>=0&&element.getClientRects().length);
  if(!controls.length)return;
  const current=controls.indexOf(document.activeElement);
  const next=current<0?(direction>0?0:controls.length-1):(current+direction+controls.length)%controls.length;
  controls[next].focus({preventScroll:true});controls[next].scrollIntoView({block:'nearest'});
 }
 window.addEventListener('keydown',event=>{
  const direction=event.code==='ArrowDown'?1:event.code==='ArrowUp'?-1:0;
  if(direction){event.preventDefault();heldArrows.add(event.code);moveFocus(direction);return;}
  // ArrowsAndSpace sends W/S alongside the arrows. Consume those companion events,
  // while allowing ordinary password typing when the toggles are centered.
  const paired=event.code==='KeyW'?'ArrowUp':event.code==='KeyS'?'ArrowDown':null;
  if(paired&&heldArrows.has(paired)){event.preventDefault();if(event.repeat)moveFocus(paired==='ArrowUp'?-1:1);}
 },true);
 window.addEventListener('keyup',event=>heldArrows.delete(event.code));
 window.addEventListener('blur',()=>heldArrows.clear());
 let hardwareMode=false;
 async function unlock(result){token=result.token;$('password').value='';$('login').hidden=true;$('panel').hidden=false;$('refresh').focus();activity();message('Maintenance unlocked.');await diagnostics();}
 async function physicalLogin(){
  if(token)return;
  try{
   const result=await api('hardware-session');hardwareMode=result.enabled;
   $('physical-login').hidden=!hardwareMode;
   if(result.token)await unlock(result);
  }catch{}
 }
 setInterval(physicalLogin,500);physicalLogin();
 function message(text,error=false){$('message').textContent=text;$('message').classList.toggle('error',error);}
 function locked(){token=null;clearTimeout(idleTimer);$('panel').hidden=true;$('login').hidden=false;$('password').value='';$('wifi-password').value='';$('confirm-dialog').close();if(!hardwareMode)$('password').focus();}
 function activity(){lastActivity=Date.now();if(token){clearTimeout(idleTimer);idleTimer=setTimeout(()=>{logout();message('Maintenance locked after five minutes of inactivity.');},300000);}}
 async function api(route,data={}){
  const response=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Arcade-Request':'maintenance',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});
  const result=await response.json();if(!response.ok){if(response.status===401&&route!=='login')locked();throw Error(result.error||'Device action failed');}return result;
 }
 async function logout(){try{if(token)await api('logout');}catch{}finally{locked();}}
 async function diagnostics(){
  const {data}=await api('status');
  if(data.wifiRestriction){
   $('ssid').value=data.wifiRestriction;$('ssid').readOnly=true;
   $('wifi-password').hidden=true;document.querySelector('label[for="wifi-password"]').hidden=true;
   $('wifi-policy-note').textContent=`Wi-Fi is restricted to ${data.wifiRestriction}. Its password is saved; no typing is needed.`;
  }
  $('diagnostics').textContent=[`Device: ${data.hostname||'unknown'}   ·   Uptime: ${data.uptime||'unknown'}`,`Installed version: ${data.version||'unknown'}`,`Wi-Fi: ${data.wifiEnabled?'enabled':'disabled'}   ·   ${data.connection||'not connected'}`,`IP addresses: ${(data.addresses||[]).join(', ')||'none'}`,`GitHub DNS: ${data.dns?'OK':'unavailable'}   ·   GitHub HTTPS connection: ${data.internet?'reachable':'unavailable'}`,`Update: ${data.update?.message||'No update has run yet.'}`,data.update?.version?`Update version: ${data.update.version}`:''].filter(Boolean).join('\n');
 }
 async function task(button,fn){button.disabled=true;try{await fn();}catch(error){message(error.message,true);}finally{button.disabled=button.id==='update'&&updatePoll!==null;}}
 $('login-form').onsubmit=event=>{event.preventDefault();task(event.submitter,async()=>{
  const result=await api('login',{password:$('password').value});await unlock(result);
 });};
 $('leave').onclick=async()=>{await logout();location.replace('http://127.0.0.1:8080/');};
 $('refresh').onclick=event=>task(event.target,diagnostics);
 $('scan').onclick=event=>task(event.target,async()=>{
  const {data}=await api('wifi/scan');$('networks').replaceChildren();
  for(const network of data){const button=document.createElement('button');button.type='button';button.textContent=`${network.ssid} · ${network.signal}% · ${network.security}`;button.onclick=()=>{$('ssid').value=network.ssid;if($('wifi-password').hidden)$('wifi-form').querySelector('button').focus();else $('wifi-password').focus();};$('networks').append(button);}
  message(data.length?'Select a network below.':'No networks found. Enable Wi-Fi, check antennas, and scan again.');
 });
 $('enable-wifi').onclick=event=>task(event.target,async()=>{await api('wifi/enable');message('Wi-Fi enabled. Scan again to find networks.');await diagnostics();});
 $('wifi-form').onsubmit=event=>{event.preventDefault();task(event.submitter,async()=>{await api('wifi/connect',{ssid:$('ssid').value,password:$('wifi-password').value});$('wifi-password').value='';message('Connection requested. Wait a moment, then refresh diagnostics to check the result.');await diagnostics();});};
 let updatePoll=null,updateBaseline=null,updateSeen=false,updateWatchStart=0;
 function stopUpdateWatch(){clearInterval(updatePoll);updatePoll=null;$('update').disabled=false;$('rollback').disabled=false;}
 async function updateProgress(){
  try{
   const state=await api('update-status');
   if(state.running||state.time!==updateBaseline)updateSeen=true;
   if(updateSeen)message(state.message,!state.running&&!state.success);
   if(updateSeen&&!state.running){stopUpdateWatch();sessionStorage.removeItem('arcade-update-pending');}
   else if(!updateSeen&&Date.now()-updateWatchStart>30000){stopUpdateWatch();sessionStorage.removeItem('arcade-update-pending');message('The update job did not start. Try again or open local administrator recovery.',true);}
  }catch{message('Installing updates; services may restart briefly. Keep the Pi powered on.');}
 }
 function watchUpdate(){
  updateWatchStart=Date.now();
  $('update').disabled=true;$('rollback').disabled=true;clearInterval(updatePoll);
  updatePoll=setInterval(updateProgress,2000);updateProgress();
 }
 $('update').onclick=event=>task(event.target,async()=>{
  updateBaseline=(await api('update-status')).time;updateSeen=false;
  await api('update');sessionStorage.setItem('arcade-update-pending',JSON.stringify({baseline:updateBaseline}));
  message('Downloading and installing all project changes. Keep the Pi powered on; the arcade will restart automatically.');
  watchUpdate();
 });
 // Resume progress after a page reload during a maintenance-service restart.
 try{const saved=JSON.parse(sessionStorage.getItem('arcade-update-pending'));if(saved){updateBaseline=saved.baseline;watchUpdate();}}catch{}
 function confirmation(title,text,fn){$('confirm-title').textContent=title;$('confirm-text').textContent=text;pending=fn;$('confirm-dialog').showModal();$('cancel').focus();}
 $('cancel').onclick=()=>{$('confirm-dialog').close();pending=null;};
 $('confirm').onclick=event=>task(event.target,async()=>{const fn=pending;pending=null;$('confirm-dialog').close();if(fn)await fn();});
 $('rollback').onclick=()=>confirmation('Restore the previous arcade?', 'The last installed game collection will become active. This does not change Wi-Fi settings.',async()=>{await api('rollback',{confirm:'rollback'});message('Restore requested. Refresh diagnostics, then return to the arcade.');});
 $('recovery').onclick=()=>confirmation('Open local administrator login?', 'The browser will close and the Pi will show a text login. Use your Linux administrator credentials, then type exit when finished to return to the arcade.',async()=>{await api('recovery',{confirm:'recovery'});locked();message('Opening the local administrator login. Use your Linux administrator username and password.');});
 for(const [id,action,label] of [['restart','reboot','Restart'],['shutdown','shutdown','Shut down']])$(id).onclick=()=>confirmation(`${label} the Raspberry Pi?`,'All games will stop. Save any maintenance work first.',async()=>{await api(action,{confirm:action});message(action==='shutdown'?'Shutdown requested. Wait until the Pi has finished shutting down before removing power.':'Restart requested. The arcade will return when the Pi finishes booting.');locked();});
 for(const event of ['keydown','pointerdown','pointermove'])window.addEventListener(event,activity,{passive:true});
 window.addEventListener('pagehide',()=>{token=null;});
 setInterval(()=>{if(token&&Date.now()-lastActivity<300000)api('session').catch(error=>message(error.message,true));},60000);
})();
