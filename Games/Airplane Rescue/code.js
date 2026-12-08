

var p5Inst = new p5(null, 'sketch');

window.preload = function () {
  initMobileControls(p5Inst);

  p5Inst._predefinedSpriteAnimations = {};
  p5Inst._pauseSpriteAnimationsByDefault = false;
  var animationListJSON = {"orderedKeys":["4e492b34-13d6-4781-91a2-866c3ff10926","d3ee2039-8c14-4309-a167-3c35ae9e7757","48484b66-471f-4b66-aa32-b4606abd6473","61eb984a-6038-4ada-bfb1-0f56cc93853c","d1d10146-7e50-4909-98e3-63baea9113a2","030360b1-461c-4ca9-9ec5-9e03f7277a26","550e9f96-0381-43b3-9748-09a3b1ac2615","0e9fcff8-1659-455d-980f-312038d7b034"],"propsByKey":{"4e492b34-13d6-4781-91a2-866c3ff10926":{"name":"planeGreen1_1","sourceUrl":"assets/api/v1/animation-library/gamelab/4mFa.jM6Smmg6K9wq4hGG.m_F5JZ5..i/category_vehicles/planeGreen1.png","frameSize":{"x":88,"y":73},"frameCount":1,"looping":true,"frameDelay":2,"version":"4mFa.jM6Smmg6K9wq4hGG.m_F5JZ5..i","categories":["vehicles"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":88,"y":73},"rootRelativePath":"assets/api/v1/animation-library/gamelab/4mFa.jM6Smmg6K9wq4hGG.m_F5JZ5..i/category_vehicles/planeGreen1.png"},"d3ee2039-8c14-4309-a167-3c35ae9e7757":{"name":"planeRed1_1","sourceUrl":null,"frameSize":{"x":88,"y":73},"frameCount":1,"looping":true,"frameDelay":12,"version":"YsN__YZ33lMv4cBA4YOj39X241_7prkE","categories":["vehicles"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":88,"y":73},"rootRelativePath":"assets/d3ee2039-8c14-4309-a167-3c35ae9e7757.png"},"48484b66-471f-4b66-aa32-b4606abd6473":{"name":"AAAAAAAAAAAA1","sourceUrl":null,"frameSize":{"x":471,"y":424},"frameCount":1,"looping":true,"frameDelay":12,"version":"bEn5GhXJAM7l7HQVrJyphJMoTq1g8iPM","categories":[""],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":471,"y":424},"rootRelativePath":"assets/48484b66-471f-4b66-aa32-b4606abd6473.png"},"61eb984a-6038-4ada-bfb1-0f56cc93853c":{"name":"animation_1","sourceUrl":null,"frameSize":{"x":100,"y":100},"frameCount":3,"looping":true,"frameDelay":12,"version":"tdQgptrpDXSGq6rZ7Z0zLfjQCQN5qdOU","loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":200,"y":200},"rootRelativePath":"assets/61eb984a-6038-4ada-bfb1-0f56cc93853c.png"},"d1d10146-7e50-4909-98e3-63baea9113a2":{"name":"animation_1_copy_1","sourceUrl":null,"frameSize":{"x":100,"y":100},"frameCount":3,"looping":true,"frameDelay":12,"version":"8WIx7VFRL0bfuqgcLOlAAW1Zj1c2AYJz","loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":200,"y":200},"rootRelativePath":"assets/d1d10146-7e50-4909-98e3-63baea9113a2.png"},"030360b1-461c-4ca9-9ec5-9e03f7277a26":{"name":"animation_2","sourceUrl":null,"frameSize":{"x":100,"y":100},"frameCount":1,"looping":true,"frameDelay":12,"version":"DSohK_7Se63uhSqLR_PrUgO1XPRcvcJi","loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":100,"y":100},"rootRelativePath":"assets/030360b1-461c-4ca9-9ec5-9e03f7277a26.png"},"550e9f96-0381-43b3-9748-09a3b1ac2615":{"name":"animation_3","sourceUrl":null,"frameSize":{"x":100,"y":100},"frameCount":1,"looping":true,"frameDelay":12,"version":"U_JPTm1.P1UDsE3XGsd_UgRl4R894RwG","loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":100,"y":100},"rootRelativePath":"assets/550e9f96-0381-43b3-9748-09a3b1ac2615.png"},"0e9fcff8-1659-455d-980f-312038d7b034":{"name":"animation_4","sourceUrl":null,"frameSize":{"x":100,"y":100},"frameCount":1,"looping":true,"frameDelay":12,"version":"SsJxKJ6CmsND4VYg4.IZRtuNVhV3aAEl","loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":100,"y":100},"rootRelativePath":"assets/0e9fcff8-1659-455d-980f-312038d7b034.png"}}};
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

var x = 220;
var health = 3;
var score = 0;
background("lightblue");
var red_plane = createSprite(randomNumber(450, 700), randomNumber(50, 350));
red_plane.setAnimation("planeRed1_1");
red_plane.velocityX = -7;
red_plane.scale = 0.8;
var Dude = createSprite(randomNumber(450, 700), randomNumber(50, 350));
Dude.setAnimation("AAAAAAAAAAAA1");
Dude.scale = 0.1;
Dude.velocityX = -10;
var FIREBALL = createSprite(500, 500);
FIREBALL.setAnimation("animation_2");
FIREBALL.scale = 0.8;
var Trail = createSprite(500, 500);
Trail.setAnimation("animation_4");
var green_plane = createSprite(100, 200);
green_plane.setAnimation("planeGreen1_1");
green_plane.scale = 0.8;
function draw() {
  background("lightblue");
  fill("black");
  textSize(30);
  text("health:", 5, 25);
  text(health, 100, 25);
  text(score, 340, 25);
  text("score:", 253, 25);
  fill("white");
  noStroke();
  ellipse(x + 30, 90, 50, 50);
  ellipse(x + 60, 110, 50, 50);
  ellipse(x, 110, 50, 50);
  x = x - 4;
  if (-80 >= x) {
    x = 450;
  }
  drawSprites();
  if (green_plane.isTouching(Dude)) {
    Dude.x = randomNumber(450, 700);
    Dude.y = randomNumber(50, 350);
    score = score + 1;
    
    
    setTimeout(function() {
    
    }, 150);
    
    
    
    
  }
  if (keyDown("l")) {
    if (keyDown("i")) {
      if (keyDown("a")) {
        if (keyDown("m")) {
          if (keyDown("g")) {
            score = 999;
          }
        }
      }
    }
  }
  if (health == 1) {
    Trail.setAnimation("animation_3");
    Trail.x = green_plane.x - 70;
    Trail.y = green_plane.y;
  }
  if (health == 2) {
    Trail.setAnimation("animation_4");
    Trail.x = green_plane.x - 70;
    Trail.y = green_plane.y;
  }
  if (health == 3) {
    Trail.x = 500;
    Trail.y = 500;
  }
  green_plane.velocityY = green_plane.velocityY + 1;
  if (-20 >= Dude.x) {
    Dude.x = randomNumber(700, 450);
    Dude.y = randomNumber(50, 350);
  }
  if (green_plane.isTouching(red_plane)) {
    green_plane.rotation = randomNumber(-10, 10);
    health = health - 1;
    red_plane.x = randomNumber(450, 700);
    red_plane.y = randomNumber(50, 350);
    FIREBALL.x = green_plane.x;
    FIREBALL.y = green_plane.y;
    FIREBALL.velocityX = -7;
  } else {
    green_plane.rotation = 0;
  }
  if (green_plane.y > 400) {
    green_plane.y = 399;
    green_plane.velocityY = -1;
  }
  if (-50 >= red_plane.x) {
    red_plane.x = randomNumber(450, 700);
    red_plane.y = randomNumber(50, 350);
  }
  if (0 > green_plane.y) {
    green_plane.y = 0;
  }
  if (health <= 0) {
    background("black");
    textSize(100);
    fill("red");
    text("U DED", 50, 200);
  }
  if (keyWentDown("space")) {
    green_plane.velocityY = -10;
  }
  if (keyWentDown("up")) {
    green_plane.velocityY = -10;
  }
  if (score >= 1000) {
    background("black");
    textSize(100);
    fill("green");
    text("dude...", 50, 200);
    text("how?", 50, 350);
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
