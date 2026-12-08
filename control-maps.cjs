// Physical names are independent of Linux event numbers and game key choices.
const buttons=['B-side','B-front','BT1','BT2','BT3','BB1','BB2','BB3','B0','R-side','R-front','RT1','RT2','RT3','RB1','RB2','RB3','R0'];
const controls=[...['B-toggle','R-toggle'].flatMap(name=>['up','down','left','right'].map(direction=>`${name}.${direction}`)),...buttons];
const keys=new Set(['UP','DOWN','LEFT','RIGHT','SPACE','ENTER','ESC','TAB','BACKSPACE','HOME',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789']);
function validateMaps(data,games=[]){
 if(data?.version!==1||!data.maps||!Object.hasOwn(data.maps,'ArrowsAndSpace'))throw Error('Button maps require ArrowsAndSpace');
 for(const [name,map] of Object.entries(data.maps)){
  if(!name||!map||typeof map!=='object'||Array.isArray(map))throw Error('Invalid button map');
  for(const [control,outputs] of Object.entries(map)){
   if(!controls.includes(control)||!Array.isArray(outputs)||outputs.some(key=>!keys.has(key)))throw Error(`Invalid button mapping: ${name}/${control}`);
  }
 }
 for(const [name,chords] of Object.entries(data.chords||{})){
  if(!Object.hasOwn(data.maps,name)||!Array.isArray(chords))throw Error('Invalid chord map');
  for(const chord of chords)if(!Array.isArray(chord.controls)||chord.controls.length<2||new Set(chord.controls).size!==chord.controls.length||chord.controls.some(control=>!controls.includes(control))||!Array.isArray(chord.keys)||!chord.keys.length||chord.keys.some(key=>!keys.has(key)))throw Error('Invalid button chord');
 }
 for(const game of games)if(!Object.hasOwn(data.maps,game.buttonMap||'ArrowsAndSpace'))throw Error(`Unknown button map for ${game.id}`);
 return data;
}
module.exports={controls,buttons,validateMaps};
