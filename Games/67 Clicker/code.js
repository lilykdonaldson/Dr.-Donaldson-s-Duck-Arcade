

var p5Inst = new p5(null, 'sketch');

window.preload = function () {
  initMobileControls(p5Inst);

  p5Inst._predefinedSpriteAnimations = {};
  p5Inst._pauseSpriteAnimationsByDefault = false;
  var animationListJSON = {"orderedKeys":["6d91b821-0027-4f90-add7-df2ab28d8a95"],"propsByKey":{"6d91b821-0027-4f90-add7-df2ab28d8a95":{"name":"67","sourceUrl":null,"frameSize":{"x":190,"y":190},"frameCount":1,"looping":true,"frameDelay":12,"version":"8SMKwe9bZ15IZoS.THJXIWYNjxOt3QPv","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":190,"y":190},"rootRelativePath":"assets/6d91b821-0027-4f90-add7-df2ab28d8a95.png"}}};
  var orderedKeys = animationListJSON.orderedKeys;
  var allAnimationsSingleFrame = false;
  orderedKeys.forEach(function (key) {
    var props = animationListJSON.propsByKey[key];
    var frameCount = allAnimationsSingleFrame ? 1 : props.frameCount;
    var image = loadImage(props.rootRelativePath, function () {
      var spriteSheet = loadSpriteSheet(
          image,
          props.frameSize.x,
          props.frameSize.y,
          frameCount
      );
      p5Inst._predefinedSpriteAnimations[props.name] = loadAnimation(spriteSheet);
      p5Inst._predefinedSpriteAnimations[props.name].looping = props.looping;
      p5Inst._predefinedSpriteAnimations[props.name].frameDelay = props.frameDelay;
    });
  });

  function wrappedExportedCode(stage) {
    if (stage === 'preload') {
      if (setup !== window.setup) {
        window.setup = setup;
      } else {
        return;
      }
    }
// -----

playSound("assets/default.mp3", false);
var c1 = 0;
var score = 0;
var sixseven = createSprite(200, 200);
sixseven.setAnimation("67");

function draw() {
sixseven.scale = c1+0.5;
if(mouseWentDown()&&mouseIsOver(sixseven)){
   c1=1.5;
   score=score+1;
 
 playSound("assets/default.mp3", true);
}

textSize(30);
  
background("white");
c1 = c1/1.1;

 drawSprites();
text(score, 100, 100);
}



// -----
    try { window.draw = draw; } catch (e) {}
    switch (stage) {
      case 'preload':
        if (preload !== window.preload) { preload(); }
        break;
      case 'setup':
        if (setup !== window.setup) { setup(); }
        break;
    }
  }
  window.wrappedExportedCode = wrappedExportedCode;
  wrappedExportedCode('preload');
};

window.setup = function () {
  window.wrappedExportedCode('setup');
};
