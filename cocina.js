class CocinaScene extends Phaser.Scene {
  constructor() {
    super('cocina');
    this.cocinaImage = null;
    this.cocinaVisible = false;
    this.animActive = false;
    this.peTimer = null;
    this.saActive = false;
    this.sabanaActive = false;
  }

  preload() {
    this.load.image('p6', 'assets/p6.png');
    this.load.image('cocina', 'assets/cocina.png');
    this.load.image('cocinap', 'assets/cocinap.png');

    for (let i = 1; i <= 7; i++) {
      this.load.image(`cocina${i}`, `assets/cocina${i}.png`);
    }

    for (let i = 1; i <= 12; i++) {
      this.load.image(`pe${i}`, `assets/pe${i}.png`);
    }

    for (let i = 1; i <= 10; i++) {
      this.load.image(`sa${i}`, `assets/sa${i}.png`);
      this.load.image(`sabana${i}`, `assets/sabana${i}.png`);
    }
  }

  create() {
    const { width, height } = this.scale;

    const p6 = this.add.image(width / 2, height / 2, 'p6');
    p6.setDisplaySize(width, height).setScrollFactor(0).setDepth(10);

    this.cocinaImage = this.add.image(width / 2, height / 2, 'cocina');
    this.cocinaImage.setVisible(false);
    this.cocinaImage.setScrollFactor(0).setDepth(20);

    this.resizeCocinaImage();
    this.scale.on('resize', this.resizeCocinaImage, this);

    this.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown()) {
        if (this.cocinaVisible) {
          this.cocinaVisible = false;
          this.cocinaImage.setVisible(false);
          if (this.peTimer) {
            this.peTimer.remove();
            this.peTimer = null;
          }
        } else {
          this.cocinaVisible = true;
          if (Math.random() < 0.4) {
            this.cocinaImage.setTexture('cocinap');
            this.peTimer = this.time.delayedCall(1000, () => {
              if (this.cocinaVisible && !this.animActive && !this.saActive && !this.sabanaActive) {
                this.startPEAnimation();
              }
            }, [], this);
          } else {
            this.cocinaImage.setTexture('cocina');
          }
          this.cocinaImage.setVisible(true);
          this.resizeCocinaImage();
        }
      }

      if (pointer.rightButtonDown() && pointer.x < width / 2) {
        if (this.cocinaVisible && !this.animActive && !this.saActive && !this.sabanaActive) {
          this.startCocinaAnimation();
        }
      }
    });

    this.keyC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keyC) && !this.saActive && !this.sabanaActive && !this.animActive) {
      this.playSAAnimation();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyS) && !this.saActive && !this.sabanaActive && !this.animActive) {
      this.playSabanaAnimation();
    }
  }

  playSAAnimation() {
    this.saActive = true;
    let index = 1;
    const play = () => {
      if (index <= 10) {
        this.cocinaImage.setTexture(`sa${index}`).setVisible(true);
        this.resizeCocinaImage();
        index++;
        this.time.delayedCall(40, play, [], this);
      } else {
        this.saActive = false;
      }
    };
    play();
  }

    playSabanaAnimation() {
    this.sabanaActive = true;
    let index = 1;
    const play = () => {
      if (index < 10) {
        this.cocinaImage.setTexture(`sabana${index}`).setVisible(true);
        this.resizeCocinaImage();
        index++;
        this.time.delayedCall(40, play, [], this);
      } else if (index === 10) {
        this.cocinaImage.setTexture(`sabana10`).setVisible(true);
        this.resizeCocinaImage();
        this.time.delayedCall(40, () => {
          this.cocinaImage.setVisible(false);
          this.sabanaActive = false;
        }, [], this);
      }
    };
    play();
  }

  startPEAnimation() {
    this.animActive = true;
    let currentIndex = 1;
    const totalFrames = 12;
    const frameDuration = 30;

    const updateFrame = () => {
      if (currentIndex <= totalFrames) {
        this.cocinaImage.setTexture(`pe${currentIndex}`);
        this.resizeCocinaImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updateFrame, [], this);
      } else {
        this.animActive = false;
      }
    };

    updateFrame();
  }

  startCocinaAnimation() {
    this.animActive = true;
    let currentIndex = 1;
    const totalFrames = 7;
    const frameDuration = 40;

    const updateFrame = () => {
      if (currentIndex <= totalFrames) {
        this.cocinaImage.setTexture(`cocina${currentIndex}`);
        this.resizeCocinaImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updateFrame, [], this);
      } else {
        this.animActive = false;
        this.scene.start('pantalla');
      }
    };

    updateFrame();
  }

  resizeCocinaImage() {
    const { width, height } = this.scale;
    const image = this.cocinaImage;
    if (!image || !image.texture) return;

    const imgWidth = image.width;
    const imgHeight = image.height;
    const scale = Math.max(width / imgWidth, height / imgHeight);
    image.setScale(scale);
    image.setPosition(width / 2, height / 2);
  }
}