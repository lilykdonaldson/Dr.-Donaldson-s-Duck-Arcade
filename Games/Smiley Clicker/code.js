

var p5Inst = new p5(null, 'sketch');

window.preload = function () {
  initMobileControls(p5Inst);

  p5Inst._predefinedSpriteAnimations = {};
  p5Inst._pauseSpriteAnimationsByDefault = false;
  var animationListJSON = {"orderedKeys":["190c1c68-96ae-403d-8b2a-ef3acb595845","faa952c0-3896-4063-aeca-e5d7b2f54159","9e21269c-1c06-4555-bf87-ee25a9554198","7d075304-3c6b-486e-9968-0047bc47a51a","97cfbee0-97d2-4d26-bbb8-163b29f68c87","9cc5f5a6-7c49-4ec2-b436-cf50b763a1da","6d81d95c-38b4-4f70-82df-d7cd1f0bdc1c","bf1a1467-b2f1-4795-b114-517bbff260c3","6ff7f04e-1d9c-4090-bef1-f8e327b771df","c1798cd2-0b49-483b-b832-e22ac5d8f350","9d4f8b8e-fdbc-48bf-8b79-ee25e9e087b9","91fe22dc-f536-45fe-aaaf-bc1373ece2b7","dad9eecd-3b1a-41da-b68f-888014cb8726"],"propsByKey":{"190c1c68-96ae-403d-8b2a-ef3acb595845":{"name":"magic 02","sourceUrl":null,"frameSize":{"x":300,"y":300},"frameCount":1,"looping":true,"frameDelay":12,"version":"dqEf08rqiwMUyWoxJ.jvwSCbzmaJmFbz","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":300,"y":300},"rootRelativePath":"assets/190c1c68-96ae-403d-8b2a-ef3acb595845.png"},"faa952c0-3896-4063-aeca-e5d7b2f54159":{"name":"God 1","sourceUrl":null,"frameSize":{"x":300,"y":300},"frameCount":1,"looping":true,"frameDelay":12,"version":"8B7Wkh3hz1WwYIFlM6z5YRavW2NKuTM7","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":300,"y":300},"rootRelativePath":"assets/faa952c0-3896-4063-aeca-e5d7b2f54159.png"},"9e21269c-1c06-4555-bf87-ee25a9554198":{"name":"God 2","sourceUrl":null,"frameSize":{"x":300,"y":300},"frameCount":1,"looping":true,"frameDelay":12,"version":"NVIimY1.4LgLGc8YzXab5NMKi3Qj5ApV","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":300,"y":300},"rootRelativePath":"assets/9e21269c-1c06-4555-bf87-ee25a9554198.png"},"7d075304-3c6b-486e-9968-0047bc47a51a":{"name":"magic 1_1","sourceUrl":null,"frameSize":{"x":298,"y":300},"frameCount":1,"looping":true,"frameDelay":12,"version":"qJ5kJaVlIugoOBTARAC9PuEtJl9QHRzt","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":298,"y":300},"rootRelativePath":"assets/7d075304-3c6b-486e-9968-0047bc47a51a.png"},"97cfbee0-97d2-4d26-bbb8-163b29f68c87":{"name":"magic 2_1","sourceUrl":null,"frameSize":{"x":318,"y":302},"frameCount":1,"looping":true,"frameDelay":12,"version":"p3kLkaSyUHQs6ZVGWqQaS0u.wz0x9b3x","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":318,"y":302},"rootRelativePath":"assets/97cfbee0-97d2-4d26-bbb8-163b29f68c87.png"},"9cc5f5a6-7c49-4ec2-b436-cf50b763a1da":{"name":"magic 2_1_copy_1","sourceUrl":null,"frameSize":{"x":318,"y":302},"frameCount":1,"looping":true,"frameDelay":12,"version":"qLjX3nDJF8x0UYcU1r2QyL1OiRQKMxIl","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":318,"y":302},"rootRelativePath":"assets/9cc5f5a6-7c49-4ec2-b436-cf50b763a1da.png"},"6d81d95c-38b4-4f70-82df-d7cd1f0bdc1c":{"name":"magic1_2","sourceUrl":"assets/api/v1/animation-library/gamelab/A0SsMIQfC0ZDDQ3lVB5mUa1CuSvxmK45/category_emoji/emoji_09.png","frameSize":{"x":300,"y":300},"frameCount":1,"looping":true,"frameDelay":2,"version":"A0SsMIQfC0ZDDQ3lVB5mUa1CuSvxmK45","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":300,"y":300},"rootRelativePath":"assets/api/v1/animation-library/gamelab/A0SsMIQfC0ZDDQ3lVB5mUa1CuSvxmK45/category_emoji/emoji_09.png"},"bf1a1467-b2f1-4795-b114-517bbff260c3":{"name":"magic 0","sourceUrl":"assets/api/v1/animation-library/gamelab/n0ZKL7BCk7DR.V7XB_SckQwGDUU4SyDZ/category_emoji/emoji_12.png","frameSize":{"x":300,"y":300},"frameCount":1,"looping":true,"frameDelay":2,"version":"n0ZKL7BCk7DR.V7XB_SckQwGDUU4SyDZ","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":300,"y":300},"rootRelativePath":"assets/api/v1/animation-library/gamelab/n0ZKL7BCk7DR.V7XB_SckQwGDUU4SyDZ/category_emoji/emoji_12.png"},"6ff7f04e-1d9c-4090-bef1-f8e327b771df":{"name":"sticker_02_1","sourceUrl":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png","frameSize":{"x":112,"y":112},"frameCount":1,"looping":true,"frameDelay":2,"version":"GpNAydF2_T833Ll23cnvNRlCI.zixIVR","categories":["stickers"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":112,"y":112},"rootRelativePath":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png"},"c1798cd2-0b49-483b-b832-e22ac5d8f350":{"name":"sticker_02_1_copy_1","sourceUrl":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png","frameSize":{"x":112,"y":112},"frameCount":1,"looping":true,"frameDelay":2,"version":"GpNAydF2_T833Ll23cnvNRlCI.zixIVR","categories":["stickers"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":112,"y":112},"rootRelativePath":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png"},"9d4f8b8e-fdbc-48bf-8b79-ee25e9e087b9":{"name":"sticker_02_1_copy_1_copy_1","sourceUrl":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png","frameSize":{"x":112,"y":112},"frameCount":1,"looping":true,"frameDelay":2,"version":"GpNAydF2_T833Ll23cnvNRlCI.zixIVR","categories":["stickers"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":112,"y":112},"rootRelativePath":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png"},"91fe22dc-f536-45fe-aaaf-bc1373ece2b7":{"name":"sticker_02_1_copy_1_copy_1_copy_1","sourceUrl":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png","frameSize":{"x":112,"y":112},"frameCount":1,"looping":true,"frameDelay":2,"version":"GpNAydF2_T833Ll23cnvNRlCI.zixIVR","categories":["stickers"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":112,"y":112},"rootRelativePath":"assets/api/v1/animation-library/gamelab/GpNAydF2_T833Ll23cnvNRlCI.zixIVR/category_stickers/sticker_02.png"},"dad9eecd-3b1a-41da-b68f-888014cb8726":{"name":"super_16_1","sourceUrl":null,"frameSize":{"x":304,"y":300},"frameCount":1,"looping":true,"frameDelay":12,"version":"YTU2y_ectxMOfAtl4kPI1D2lYtLqTPgo","categories":["emoji"],"loadedFromSource":true,"loadFailed":false,"saved":true,"sourceSize":{"x":304,"y":300},"rootRelativePath":"assets/dad9eecd-3b1a-41da-b68f-888014cb8726.png"}}};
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

background("blue");
var lastclick = 0;
var score = 0;
var sad = createSprite(200, 200);
sad.setAnimation("magic 0");
sad.scale = 0.5;
var effect = createSprite(100, 200);
var effect1 = createSprite(500, 500);
var effect2 = createSprite(500, 500);
var effect3 = createSprite(500, 500);
effect.setAnimation("sticker_02_1");
effect1.setAnimation("sticker_02_1");
effect2.setAnimation("sticker_02_1");
effect3.setAnimation("sticker_02_1");
function draw() {
  background("blue");
  if (keyWentDown("space")) {
    effect.x = randomNumber(0, 400);
    effect.y = randomNumber(0, 400);
    score = score + 1;
  }
  textSize(50);
  text("Score", 20, 40);
  text(score, 170, 40);
  if (score > 100) {
    sad.setAnimation("magic 1_1");
    if (keyWentDown("space")) {
      effect1.x = randomNumber(0, 400);
      effect1.y = randomNumber(0, 400);
      score = score + 4;
    }
  }
  if (score > 1000) {
    sad.setAnimation("magic 2_1");
    if (keyWentDown("space")) {
      effect2.x = randomNumber(0, 400);
      effect2.y = randomNumber(0, 400);
      score = score + 10;
    }
  }
  if (score > 5000) {
    sad.setAnimation("super_16_1");
    if (keyWentDown("space")) {
      effect3.x = randomNumber(0, 400);
      effect3.y = randomNumber(0, 400);
      score = score + 30;
    }
  }
  if (score > 50000) {
    sad.setAnimation("God 2");
    if (keyWentDown("space")) {
      score = score + 100;
    }
  }
  if (score > 100000) {
    background("green");
    textSize(50);
    fill("yellow");
    text("YOU WIN", 100, 100);
  }
  if (keyWentDown("up")) {
    score = score + 10000;
  }
  drawSprites();
}
drawSprites();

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
