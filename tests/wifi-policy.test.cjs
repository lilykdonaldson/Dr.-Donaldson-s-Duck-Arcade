const test=require('node:test'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const {createAdminServer,passwordRecord}=require('../maintenance/server.cjs');
test('Pinned Wi-Fi can be reconnected from maintenance without entering a name or password',{timeout:15000},async()=>{
 const connections=[];
 const server=createAdminServer({record:await passwordRecord('test-password-123'),run:async(action,data)=>{
  if(action==='status')return {hostname:'test-pi',wifiRestriction:'Not an iPhone',wifiEnabled:true};
  if(action==='scan')return [{ssid:'Not an iPhone',signal:100,security:'secured'}];
  if(action==='connect'){connections.push(data);return {};}
  return {};
 }});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
  browser=await chromium.launch({...(process.env.ARCADE_BROWSER_CHANNEL?{channel:process.env.ARCADE_BROWSER_CHANNEL}:{}),headless:true});
  const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.locator('#password').fill('test-password-123');await page.getByRole('button',{name:'Unlock maintenance'}).click();
  await page.getByText('Wi-Fi is restricted to Not an iPhone.',{exact:false}).waitFor();
  assert.equal(await page.locator('#ssid').inputValue(),'Not an iPhone');
  assert.equal(await page.locator('#ssid').evaluate(element=>element.readOnly),true);
  assert.equal(await page.locator('#wifi-password').isVisible(),false);
  await page.locator('#scan').click();await page.getByRole('button',{name:/Not an iPhone · 100/}).click();
  await page.keyboard.press('Space');await page.getByText('Connection requested.',{exact:false}).waitFor();
  assert.equal(connections.length,1);assert.equal(connections[0].ssid,'Not an iPhone');assert.equal(connections[0].password,'');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
});
