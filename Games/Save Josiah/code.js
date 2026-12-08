

var p5Inst = new p5(null, 'sketch');

window.preload = function () {
  initMobileControls(p5Inst);

  p5Inst._predefinedSpriteAnimations = {};
  p5Inst._pauseSpriteAnimationsByDefault = false;
  var animationListJSON = {"orderedKeys":["9b6dd2f1-0ad4-4471-9fce-067e22c559c3","42448043-3fe4-4688-a353-cd05fca69f75","c2e34766-22f8-4338-9492-697db146729d"],"propsByKey":{"9b6dd2f1-0ad4-4471-9fce-067e22c559c3":{"name":"ore_coal_1","sourceUrl":"assets/api/v1/animation-library/gamelab/EXwnEiZdteOE6ff6APB3RBor0vYegUVU/category_video_games/ore_coal.png","frameSize":{"x":128,"y":128},"frameCount":1,"looping":true,"frameDelay":2,"version":"EXwnEiZdteOE6ff6APB3RBor0vYegUVU","categories":["video_games"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":128,"y":128},"rootRelativePath":"assets/api/v1/animation-library/gamelab/EXwnEiZdteOE6ff6APB3RBor0vYegUVU/category_video_games/ore_coal.png"},"42448043-3fe4-4688-a353-cd05fca69f75":{"name":"ore_coal_2","sourceUrl":"assets/api/v1/animation-library/gamelab/EXwnEiZdteOE6ff6APB3RBor0vYegUVU/category_video_games/ore_coal.png","frameSize":{"x":128,"y":128},"frameCount":1,"looping":true,"frameDelay":2,"version":"EXwnEiZdteOE6ff6APB3RBor0vYegUVU","categories":["video_games"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":128,"y":128},"rootRelativePath":"assets/api/v1/animation-library/gamelab/EXwnEiZdteOE6ff6APB3RBor0vYegUVU/category_video_games/ore_coal.png"},"c2e34766-22f8-4338-9492-697db146729d":{"name":"Screenshot 2026-09-11 10.04.49 AM.png_2","sourceUrl":null,"frameSize":{"x":252,"y":156},"frameCount":1,"looping":true,"frameDelay":12,"version":"K9M09D6I3phywarJCaNcCqf22cyW5Wf6","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":252,"y":156},"rootRelativePath":"assets/c2e34766-22f8-4338-9492-697db146729d.png"}}};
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

var josiah = createSprite(200, 200);
var rock2 = createSprite(258, 306);
var rock1 = createSprite(144, 308);
josiah.setAnimation("Screenshot 2026-09-11 10.04.49 AM.png_2");
rock1.setAnimation("ore_coal_1");
rock2.setAnimation("ore_coal_2");
rock1.velocityX = -3;
rock2.velocityX = -5;
josiah.scale = 0.6;
rock1.scale = 0.6;
rock2.scale = 0.6;
var health = 10;
function draw() {
  background("skyblue");
  if (keyWentDown("up")) {
    josiah.velocityY = -3;
  }
  if (josiah.y < 48) {
    josiah.velocityY = 3;
  }
  if (josiah.y > 360) {
    josiah.y = 0;
    josiah.y = 359;
  }
  if (rock1.x < 0) {
    rock1.x = 500;
  }
  if (rock1.x < 0) {
    rock1.x = 500;
  }
  if (rock1.isTouching(josiah)) {
    health = health - 5;
  }
  if (rock2.isTouching(josiah)) {
    health = health - 5;
  }
  drawSprites();
  fill("yellow");
  textSize(20);
  text("Health", 280, 30);
  text(health, 350, 30);
  if (health < 0) {
    background("black");
    fill("blue");
    text("game over", 192, 188);
    textSize(12);
  }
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
