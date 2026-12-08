// Every local game frame forwards physical arrow transitions to the kiosk.
(() => {
 const root=window.parent===window?window:window.parent;
 function send(detail){
  if(root===window)window.dispatchEvent(new CustomEvent('arcade-key',{detail}));
  else root.postMessage({type:'duck-arcade-input',...detail},new URL(document.referrer||location.href).origin);
 }
 let buttonMouseCanvas=null;
 function mouseEvent(canvas,type,pressed){
  const bounds=canvas.getBoundingClientRect();
  canvas.dispatchEvent(new MouseEvent(type,{bubbles:true,cancelable:true,view:window,button:0,buttons:pressed?1:0,
   clientX:bounds.left+bounds.width/2,clientY:bounds.top+bounds.height/2}));
 }
 function releaseButtonMouse(){
  if(!buttonMouseCanvas)return;
  mouseEvent(buttonMouseCanvas,'mouseup',false);mouseEvent(buttonMouseCanvas,'click',false);buttonMouseCanvas=null;
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,event=>{
  // Cancel browser scrolling, but let the game receive the same key event.
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Home','F10'].includes(event.code))event.preventDefault();
  // Cabinet buttons send Space. Also provide a left click for mouse-based Game Lab games.
  // The launcher has no canvas, so menu navigation still activates exactly once.
  if(event.code==='Space'){
   if(type==='keydown'&&!event.repeat){
    const canvas=document.querySelector('canvas');
    if(canvas){buttonMouseCanvas=canvas;mouseEvent(canvas,'mousemove',false);mouseEvent(canvas,'mousedown',true);}
   }else if(type==='keyup')releaseButtonMouse();
  }
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home'].includes(event.key))return;
  send({key:event.key,down:type==='keydown'});
 },true);
 window.addEventListener('keydown',event=>{
  if((event.code==='F10'||(event.ctrlKey&&event.code==='KeyM'))&&!event.repeat){event.preventDefault();send({maintenance:true});}
 },true);
 window.addEventListener('blur',()=>{
  releaseButtonMouse();
  if(root===window)window.dispatchEvent(new Event('arcade-clear-keys'));
  else send({clear:true});
 });
})();
