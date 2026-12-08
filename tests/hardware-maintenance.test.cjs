const test=require('node:test'),assert=require('node:assert/strict');
const {createAdminServer,passwordRecord}=require('../maintenance/server.cjs');
test('Physical authorization is secret-protected, expires, is single-use, and preserves password login',async()=>{
 let now=1000;const secret='a'.repeat(64),record=await passwordRecord('test-password-123');
 const server=createAdminServer({record,hardwareSecret:secret,now:()=>now,run:async()=>({hostname:'test'})});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`;
 const request=(route,data={},headers={})=>fetch(origin+'/api/'+route,{method:'POST',headers:{Origin:origin,'X-Arcade-Request':'maintenance','Content-Type':'application/json',...headers},body:JSON.stringify(data)});
 try{
  assert.equal((await request('hardware-grant')).status,403);
  assert.equal((await request('hardware-grant',{}, {'X-Arcade-Hardware':'wrong'})).status,403);
  assert.equal((await (await request('hardware-session')).json()).token,undefined);
  assert.equal((await request('hardware-grant',{}, {'X-Arcade-Hardware':secret})).status,200);
  assert.equal((await request('hardware-session',{}, {Origin:'http://127.0.0.1:8081'})).status,403);
  const session=await (await request('hardware-session')).json();assert.ok(session.token);
  assert.equal((await request('status',{}, {Authorization:'Bearer '+session.token})).status,200);
  assert.equal((await (await request('hardware-session')).json()).token,undefined);
  await request('hardware-grant',{}, {'X-Arcade-Hardware':secret});now+=20001;
  assert.equal((await (await request('hardware-session')).json()).token,undefined);
  assert.equal((await request('login',{password:'test-password-123'})).status,200);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
test('Maintenance panel accepts physical approval and still displays keyboard password login', {timeout:15000},async()=>{
 const {chromium}=require('playwright');const secret='b'.repeat(64);
 const server=createAdminServer({record:await passwordRecord('test-password-123'),hardwareSecret:secret,run:async()=>({hostname:'physical-test'})});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`;let browser;
 try{
  browser=await chromium.launch({...(process.env.ARCADE_BROWSER_CHANNEL?{channel:process.env.ARCADE_BROWSER_CHANNEL}:{}),headless:true});
  const page=await browser.newPage();await page.goto(origin);
  await page.locator('#physical-login').waitFor({state:'visible'});
  assert.equal(await page.locator('#password').isVisible(),true);
  assert.equal(await page.locator('#panel').isVisible(),false);
  await fetch(origin+'/api/hardware-grant',{method:'POST',headers:{'X-Arcade-Hardware':secret},body:'{}'});
  await page.locator('#panel').waitFor({state:'visible'});
  await page.getByText('Device: physical-test',{exact:false}).waitFor();
  assert.equal(await page.locator('#refresh').evaluate(element=>element===document.activeElement),true);
  await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#restart').evaluate(element=>element===document.activeElement),true);
  await page.keyboard.press('ArrowUp');assert.equal(await page.locator('#refresh').evaluate(element=>element===document.activeElement),true);
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Space');
  await page.locator('#confirm-dialog').waitFor({state:'visible'});
  assert.equal(await page.locator('#cancel').evaluate(element=>element===document.activeElement),true);
  await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#confirm').evaluate(element=>element===document.activeElement),true);
  await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#cancel').evaluate(element=>element===document.activeElement),true);
  await page.keyboard.press('Space');assert.equal(await page.locator('#confirm-dialog').isVisible(),false);
  await page.locator('#ssid').focus();
  await page.keyboard.down('ArrowDown');await page.keyboard.press('s');await page.keyboard.up('ArrowDown');
  assert.equal(await page.locator('#wifi-password').evaluate(element=>element===document.activeElement),true);
  assert.equal(await page.locator('#wifi-password').inputValue(),'','Paired S must not be typed into a Wi-Fi password');
  await page.keyboard.type('wasd');assert.equal(await page.locator('#wifi-password').inputValue(),'wasd','Ordinary keyboard typing remains available');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
});
