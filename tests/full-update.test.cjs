const test=require('node:test'),assert=require('node:assert/strict');
const {createAdminServer,passwordRecord}=require('../maintenance/server.cjs');
const {chromium}=require('playwright');
test('Update progress is read-only without a token; update installation still requires login',async()=>{
 const state={time:'new',running:true,message:'Installing components',version:'abc',privateField:'not public'};
 const server=createAdminServer({record:await passwordRecord('test-password-123'),readUpdate:async()=>state,run:async()=>{throw Error('Must not invoke device helper');}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`;
 const post=(route,from=origin)=>fetch(origin+'/api/'+route,{method:'POST',headers:{Origin:from,'X-Arcade-Request':'maintenance','Content-Type':'application/json'},body:'{}'});
 try{
  const progress=await (await post('update-status')).json();assert.equal(progress.message,'Installing components');assert.equal(progress.privateField,undefined);
  assert.equal((await post('update')).status,401);
  assert.equal((await post('update-status','http://127.0.0.1:8081')).status,403);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
test('Maintenance update button installs once, disables duplicate requests, and polls success automatically',{timeout:20000},async()=>{
 let state={time:'old',running:false,message:'Ready'},updates=0;
 const server=createAdminServer({record:await passwordRecord('test-password-123'),readUpdate:async()=>state,run:async action=>{
  if(action==='update'){updates++;state={time:'started',running:true,message:'Installing controls and maintenance…'};return {};}
  return {hostname:'test-pi'};
 }});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`;let browser;
 try{
  browser=await chromium.launch({...(process.env.ARCADE_BROWSER_CHANNEL?{channel:process.env.ARCADE_BROWSER_CHANNEL}:{}),headless:true});
  const page=await browser.newPage();await page.goto(origin);await page.locator('#password').fill('test-password-123');await page.getByRole('button',{name:'Unlock maintenance'}).click();
  await page.locator('#panel').waitFor({state:'visible'});await page.getByRole('button',{name:'Pull & install updates'}).click();
  await page.getByText('Installing controls and maintenance…',{exact:true}).waitFor();
  assert.equal(updates,1);assert.equal(await page.locator('#update').isDisabled(),true);assert.equal(await page.locator('#rollback').isDisabled(),true);
  state={time:'finished',running:false,success:true,message:'All project updates installed. The arcade is ready.'};
  await page.getByText(state.message,{exact:true}).waitFor();
  assert.equal(await page.locator('#update').isDisabled(),false);assert.equal(await page.locator('#rollback').isDisabled(),false);
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
});
