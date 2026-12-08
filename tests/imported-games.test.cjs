const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises');
const {chromium}=require('playwright');const {createStaticServer}=require('../server.cjs');
test('Six imported Game Lab games load offline, accept cabinet keys, and return home',{timeout:90000},async()=>{
 const gamesServer=createStaticServer({role:'games'});await new Promise(resolve=>gamesServer.listen(0,'127.0.0.1',resolve));const gameOrigin=`http://127.0.0.1:${gamesServer.address().port}`;
 const server=createStaticServer({role:'launcher',gameOrigin});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
  browser=await chromium.launch({...(process.env.ARCADE_BROWSER_CHANNEL?{channel:process.env.ARCADE_BROWSER_CHANNEL}:{}),headless:true});
  const context=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'}),external=[],errors=[],failed=[];
  await context.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1'){external.push(route.request().url());return route.abort();}return route.continue();});
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));page.on('response',response=>{if(response.status()>=400)failed.push(response.url());});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.locator('#enter').waitFor();await page.keyboard.press('Space');
  const manifest=JSON.parse(await fs.readFile('games.json'));
  for(let index=3;index<manifest.length;index++){
   const entry=manifest[index];await page.locator(`[data-game="${index}"]`).click();
   assert.ok((await page.locator('.details .byline').textContent()).includes(entry.author));
   assert.ok(!/space|arrow key/i.test(await page.locator('.controls').textContent()),'Instructions describe physical controls');
   await page.locator('#play').click();const canvas=page.frameLocator('iframe').locator('canvas');await canvas.waitFor({state:'visible'});
   const game=page.frames().find(frame=>frame!==page.mainFrame());await game.waitForFunction(()=>window.p5Inst?.allSprites?.length>0);await canvas.focus();
   if(['67-clicker','gorilla-clicker','smiley-clicker'].includes(entry.id)){
    await game.evaluate(()=>{window.drawnText=[];const original=window.text;window.text=(...args)=>{window.drawnText.push(args[0]);if(window.drawnText.length>150)window.drawnText.shift();return original(...args);};});
    await page.keyboard.down('Space');await page.waitForTimeout(150);await page.keyboard.up('Space');
    assert.ok(await game.evaluate(()=>window.drawnText.includes(1)),entry.name+' accepts ordinary button clicks');
    if(entry.id==='smiley-clicker'){
     await page.keyboard.down('ArrowUp');await page.waitForTimeout(150);await page.keyboard.up('ArrowUp');
     assert.ok(await game.evaluate(()=>window.drawnText.includes(10001)),'Up from the all-button chord awards the bonus');
    }
   }else if(entry.id==='one-bird-two-stones'){
    const before=await game.evaluate(()=>p5Inst.allSprites[1].x);await page.keyboard.down('ArrowRight');await page.waitForTimeout(100);await page.keyboard.up('ArrowRight');
    assert.ok(await game.evaluate(()=>p5Inst.allSprites[1].x)>before,'Toggle moves the bird');
   }else if(entry.id==='airplane-rescue'){
    await page.keyboard.down('Space');await page.waitForTimeout(80);await page.keyboard.up('Space');assert.ok(await game.evaluate(()=>p5Inst.allSprites[4].velocityY)<0,'Button flaps the plane');
    await game.evaluate(()=>{window.drawnText=[];const original=window.text;window.text=(...args)=>{window.drawnText.push(args[0]);return original(...args);};});
    for(const key of ['l','i','a','m','g'])await page.keyboard.down(key);
    await game.waitForFunction(()=>window.drawnText.includes(999));
    for(const key of ['l','i','a','m','g'])await page.keyboard.up(key);
   }else{
    await page.keyboard.down('ArrowUp');await page.waitForTimeout(80);await page.keyboard.up('ArrowUp');assert.ok(await game.evaluate(()=>p5Inst.allSprites[0].velocityY)<0,'Toggle sends Josiah upward');
   }
   await page.keyboard.down('Home');await page.locator('#return-progress').waitFor({state:'visible'});await page.locator('.card').first().waitFor({timeout:4500});await page.keyboard.up('Home');
  }
  await fs.mkdir('test-results',{recursive:true});await page.screenshot({path:'test-results/nine-game-collection.png',fullPage:true});
  const selected=await page.locator('.card.selected').boundingBox(),footer=await page.locator('footer').boundingBox();
  assert.ok(selected.y+selected.height<=footer.y,'Focused game card and credit stay above the footer');
  assert.deepEqual(external,[],'No external dependencies');assert.deepEqual(errors,[],'No runtime errors');assert.deepEqual(failed,[],'All game assets load');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));await new Promise(resolve=>gamesServer.close(resolve));}
});
