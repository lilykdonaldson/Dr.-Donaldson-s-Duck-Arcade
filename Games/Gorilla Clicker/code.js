

var p5Inst = new p5(null, 'sketch');

window.preload = function () {
  initMobileControls(p5Inst);

  p5Inst._predefinedSpriteAnimations = {};
  p5Inst._pauseSpriteAnimationsByDefault = false;
  var animationListJSON = {"orderedKeys":["9f9fa27c-8836-42b4-92ce-9eb874e58025","e370e3b2-f79b-4ca9-9d94-a801b86e37ca","ad94dd15-86ca-45e8-867a-a304f74d0e75","27802988-bcfb-44e4-8494-3362794ecee5","133cc71f-4503-43e3-ad56-432182a61cc9"],"propsByKey":{"9f9fa27c-8836-42b4-92ce-9eb874e58025":{"name":"imageedit_3_2502689816.png_1","sourceUrl":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/9f9fa27c-8836-42b4-92ce-9eb874e58025.png","frameSize":{"x":249,"y":249},"frameCount":1,"looping":true,"frameDelay":4,"version":"i2_RF8l0JcsZbPBlf8KHpJy8nfh.KxPS","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":249,"y":249},"rootRelativePath":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/9f9fa27c-8836-42b4-92ce-9eb874e58025.png"},"e370e3b2-f79b-4ca9-9d94-a801b86e37ca":{"name":"imageedit_6_9321845898.png_1","sourceUrl":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/e370e3b2-f79b-4ca9-9d94-a801b86e37ca.png","frameSize":{"x":249,"y":249},"frameCount":1,"looping":true,"frameDelay":4,"version":"TvhUXkjKBrZidg3fFfCzj5Zxx5lxGz2L","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":249,"y":249},"rootRelativePath":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/e370e3b2-f79b-4ca9-9d94-a801b86e37ca.png"},"ad94dd15-86ca-45e8-867a-a304f74d0e75":{"name":"sticker_01_1","sourceUrl":"assets/api/v1/animation-library/gamelab/PNezZ9Dmlr9Bc7EMgeaCL0q3oSs9KfUX/category_stickers/sticker_01.png","frameSize":{"x":100,"y":136},"frameCount":1,"looping":true,"frameDelay":2,"version":"PNezZ9Dmlr9Bc7EMgeaCL0q3oSs9KfUX","categories":["stickers"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":100,"y":136},"rootRelativePath":"assets/api/v1/animation-library/gamelab/PNezZ9Dmlr9Bc7EMgeaCL0q3oSs9KfUX/category_stickers/sticker_01.png"},"27802988-bcfb-44e4-8494-3362794ecee5":{"name":"images (2).jpeg_1","sourceUrl":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/27802988-bcfb-44e4-8494-3362794ecee5.png","frameSize":{"x":236,"y":316},"frameCount":1,"looping":true,"frameDelay":4,"version":"b1TPJAlDTalqspabGH6iB3z8uwatqPMl","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":236,"y":316},"rootRelativePath":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/27802988-bcfb-44e4-8494-3362794ecee5.png"},"133cc71f-4503-43e3-ad56-432182a61cc9":{"name":"imageedit_1_5707596854.jpg_1","sourceUrl":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/133cc71f-4503-43e3-ad56-432182a61cc9.png","frameSize":{"x":530,"y":298},"frameCount":1,"looping":true,"frameDelay":4,"version":"0ese3Jmkc_sJXbrtFEHFd5DIektuATDq","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":530,"y":298},"rootRelativePath":"assets/v3/animations/50ae31f5-a449-49eb-b493-c4b91aff2a01/133cc71f-4503-43e3-ad56-432182a61cc9.png"}}};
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

var clicks = 0;
var gorilla = createSprite(200, 200);
var arrow = createSprite(128, 279);
var arrow2 = createSprite(316, 145);
gorilla.setAnimation("imageedit_3_2502689816.png_1");
arrow2.setAnimation("imageedit_6_9321845898.png_1");
arrow.setAnimation("sticker_01_1");
gorilla.scale = 1.5;
gorilla.debug = true;
arrow2.scale = .7;
arrow.scale = .7;
var heaven = createSprite(200, 200);
heaven.setAnimation("imageedit_1_5707596854.jpg_1");
heaven.visible = false;
function draw() {
  if (mouseWentDown("leftButton")) {
    clicks = clicks + 1;
  }
  if (World.mouseX >= 150) {
    if (300 >= World.mouseX) {
      if (World.mouseY >= 150) {
        if (300 >= World.mouseY) {
          if (mouseWentDown("leftButton")) {
            gorilla.rotation = randomNumber(-10, 10);
          }
        }
      }
    }
  }
  if (clicks > 29) {
    heaven.visible = true;
  }
  background("skyblue");
  textFont("gaming");
  textSize(24);
  fill("yellow");
  text("Click KingKong For heaven", 20, 29);
  fill("green");
  rect(0, 321, 1000, 100);
  text(clicks, 304, 31);
  drawSprites();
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
