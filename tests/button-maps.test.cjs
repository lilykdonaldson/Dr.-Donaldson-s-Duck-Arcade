const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {controls,buttons,validateMaps}=require('../control-maps.cjs');
const {createStaticServer}=require('../server.cjs');
test('ArrowsAndSpace covers every named input and normal games; Skylin uses the bonus chord',async()=>{
 const data=JSON.parse(await fs.readFile('button-maps.json')),games=JSON.parse(await fs.readFile('games.json'));
 validateMaps(data,games);assert.equal(controls.length,26);assert.equal(buttons.length,18);
 assert.deepEqual(Object.keys(data.maps.ArrowsAndSpace).sort(),[...controls].sort());
 for(const game of games)assert.equal(game.buttonMap,({'smiley-clicker':'SkylinAllButtons','airplane-rescue':'LiamTwelveButtons'})[game.id]||'ArrowsAndSpace');
 assert.deepEqual(data.maps.LiamTwelveButtons,data.maps.ArrowsAndSpace);
 assert.deepEqual([...data.chords.LiamTwelveButtons[0].controls].sort(),['RT','BT','RB','BB'].flatMap(prefix=>[1,2,3].map(i=>prefix+i)).sort());
 assert.deepEqual(data.chords.LiamTwelveButtons[0].keys,['L','I','A','M','G']);
 const chord=data.chords.SkylinAllButtons[0];assert.deepEqual([...chord.controls].sort(),buttons.filter(name=>!['B-side','R-side'].includes(name)).sort());assert.equal(chord.controls.length,16);assert.deepEqual(chord.keys,['UP']);
 for(const toggle of ['B-toggle','R-toggle'])assert.deepEqual(data.maps.SkylinAllButtons[toggle+'.up'],[],'Toggle up cannot bypass the all-button bonus');
 for(const toggle of ['B-toggle','R-toggle'])for(const [direction,arrow,letter] of [['up','UP','W'],['down','DOWN','S'],['left','LEFT','A'],['right','RIGHT','D']])assert.deepEqual(data.maps.ArrowsAndSpace[`${toggle}.${direction}`],[arrow,letter]);
 for(const button of buttons)assert.deepEqual(data.maps.ArrowsAndSpace[button],['SPACE']);
 assert.throws(()=>validateMaps({version:1,maps:{ArrowsAndSpace:{BT1:['LEFTCTRL']}}}),/Invalid/);
 assert.throws(()=>validateMaps(data,[{id:'bad',buttonMap:'Missing'}]),/Unknown/);
});
test('Launcher selects a game profile, rejects cross-origin writes, and restores menu map',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'duck-maps-'));
 const server=createStaticServer({root,role:'launcher'});
 try{
  const data=JSON.parse(await fs.readFile('button-maps.json'));data.maps.Complex={BT1:['X'], 'R-toggle.up':['W']};
  await fs.writeFile(path.join(root,'button-maps.json'),JSON.stringify(data));
  await fs.writeFile(path.join(root,'games.json'),JSON.stringify([{id:'complex',buttonMap:'Complex'}]));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`,url=origin+'/api/input-profile';
  const post=(gameId,from=origin)=>fetch(url,{method:'POST',headers:{Origin:from,'X-Arcade-Input':'1','Content-Type':'application/json'},body:JSON.stringify({gameId})});
  assert.equal((await (await fetch(url)).json()).profile,'ArrowsAndSpace');
  assert.equal((await post('complex','http://127.0.0.1:8081')).status,403);
  assert.equal((await post('missing')).status,400);
  assert.equal((await post('complex')).status,200);
  const active=await (await fetch(url)).json();assert.equal(active.profile,'Complex');assert.deepEqual(active.bindings.BT1,['X']);
  await post(null);assert.equal((await (await fetch(url)).json()).profile,'ArrowsAndSpace');
 }finally{await new Promise(resolve=>server.close(resolve));await fs.rm(root,{recursive:true,force:true});}
});
