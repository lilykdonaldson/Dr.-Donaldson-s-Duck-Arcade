

var p5Inst = new p5(null, 'sketch');

window.preload = function () {
  initMobileControls(p5Inst);

  p5Inst._predefinedSpriteAnimations = {};
  p5Inst._pauseSpriteAnimationsByDefault = false;
  var animationListJSON = {"orderedKeys":["27bd1e66-92e5-4908-8903-21e3881ff798","e4e3472b-cdcf-4d51-8bdf-4b63564f0c56","6ef9f257-ab57-4a0c-a563-e4e81b3a458b","c3e42da8-91fb-4b4f-b96e-3bd8ab6b4412"],"propsByKey":{"27bd1e66-92e5-4908-8903-21e3881ff798":{"name":"parrot_1_1","sourceUrl":"assets/api/v1/animation-library/gamelab/BZGAByEEnH1p7Pa.aHfvayyRnt82ZzT/category_animals/parrot_1.png","frameSize":{"x":399,"y":227},"frameCount":1,"looping":true,"frameDelay":2,"version":"BZGAByEEnH1p7Pa.aHfvayyRnt82ZzT.","categories":["animals"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":399,"y":227},"rootRelativePath":"assets/api/v1/animation-library/gamelab/BZGAByEEnH1p7Pa.aHfvayyRnt82ZzT/category_animals/parrot_1.png"},"e4e3472b-cdcf-4d51-8bdf-4b63564f0c56":{"name":"continuous_grass_1","sourceUrl":null,"frameSize":{"x":800,"y":398},"frameCount":5,"looping":true,"frameDelay":12,"version":"DiwdDlNa5S18o9KdFdBB.vKq9bHAvo.S","categories":["backgrounds"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":1600,"y":1194},"rootRelativePath":"assets/e4e3472b-cdcf-4d51-8bdf-4b63564f0c56.png"},"6ef9f257-ab57-4a0c-a563-e4e81b3a458b":{"name":"Screenshot 2026-11-13 3.20.34 PM.png_1","sourceUrl":null,"frameSize":{"x":65,"y":71},"frameCount":1,"looping":true,"frameDelay":12,"version":"wZyEJKzhp3mcpcceOV8qvZ.HdovE1tNt","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":65,"y":71},"rootRelativePath":"assets/6ef9f257-ab57-4a0c-a563-e4e81b3a458b.png"},"c3e42da8-91fb-4b4f-b96e-3bd8ab6b4412":{"name":"shrimp_1","sourceUrl":"assets/api/v1/animation-library/gamelab/QxWwrIW6Q0JHXjAkYIDzGlotMkFHNoCA/category_food/shrimp.png","frameSize":{"x":357,"y":391},"frameCount":1,"looping":true,"frameDelay":2,"version":"QxWwrIW6Q0JHXjAkYIDzGlotMkFHNoCA","categories":["food"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":357,"y":391},"rootRelativePath":"assets/api/v1/animation-library/gamelab/QxWwrIW6Q0JHXjAkYIDzGlotMkFHNoCA/category_food/shrimp.png"}}};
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

var background = createSprite(200, 200);
background.setAnimation("continuous_grass_1");
var bird = createSprite(200, 200);
bird.setAnimation("parrot_1_1");
bird.scale = 0.35;
var rock = createSprite(350, 220);
rock.setAnimation("Screenshot 2026-11-13 3.20.34 PM.png_1");
var health = 100;
var score = 0;
var shrimp = createSprite(320, 120);
shrimp.setAnimation("shrimp_1");
shrimp.scale = 0.2;
function draw() {
  if (keyDown("down")) {
    bird.y = bird.y + 10;
  }
  if (keyDown("left")) {
    bird.x = bird.x - 10;
  }
  if (keyDown("up")) {
    bird.y = bird.y - 10;
  }
  if (keyDown("right")) {
    bird.x = bird.x + 10;
  }
  drawSprites();
  if (bird.x > 380) {
    bird.x = 380;
  }
  if (bird.x < 20) {
    bird.x = 20;
  }
  if (bird.y < 10) {
    bird.y = 10;
  }
  if (bird.y > 380) {
    bird.y = 380;
  }
  if (0 == World.frameCount % 30) {
    rock.x = randomNumber(1, 370);
    rock.y = randomNumber(1, 370);
  }
  if (0 == World.frameCount % 30) {
    shrimp.x = randomNumber(1, 370);
    shrimp.y = randomNumber(1, 370);
  }
  if (bird.isTouching(rock)) {
    health = health - 1;
  }
  if (bird.isTouching(shrimp)) {
    score = score + 1;
  }
  textSize(22);
  text("health", 20, 30);
  text(health, 85, 30);
  textSize(22);
  text("score", 20, 55);
  text(score, 85, 55);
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
