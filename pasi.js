class PasiScene extends Phaser.Scene {
  constructor() {
    super('pasi');
    this.pasiImage = null;
    this.pasiVisible = false;
    this.isPasiPMode = false;
    this.animActive = false;
    this.peTimer = null;
    this.saActive = false;
    this.sabanaActive = false;
  }

  preload() {
    this.load.image('p6', 'assets/p6.png');
    this.load.image('pasi', 'assets/pasi.png');
    this.load.image('pasip', 'assets/pasip.png');

    for (let i = 1; i <= 10; i++) {
      this.load.image(`pasi${i}`, `assets/pasi${i}.png`);
      this.load.image(`pasip${i}`, `assets/pasip${i}.png`);
      this.load.image(`sa${i}`, `assets/sa${i}.png`);
      this.load.image(`sabana${i}`, `assets/sabana${i}.png`);
    }

    for (let i = 1; i <= 12; i++) {
      this.load.image(`pe${i}`, `assets/pe${i}.png`);
    }
  }

  create() {
    const { width, height } = this.scale;

    const p6 = this.add.image(width / 2, height / 2, 'p6');
    p6.setDisplaySize(width, height).setScrollFactor(0).setDepth(10);

    this.pasiImage = this.add.image(width / 2, height / 2, 'pasi');
    this.pasiImage.setVisible(false);
    this.pasiImage.setScrollFactor(0).setDepth(20);

    this.resizePasiImage();
    this.scale.on('resize', this.resizePasiImage, this);

    this.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown()) {
        if (this.pasiVisible) {
          this.pasiVisible = false;
          this.pasiImage.setVisible(false);
          if (this.peTimer) {
            this.peTimer.remove();
            this.peTimer = null;
          }
        } else {
          this.pasiVisible = true;
          if (Math.random() < 0.4) {
            this.pasiImage.setTexture('pasip');
            this.isPasiPMode = true;
            this.peTimer = this.time.delayedCall(1000, () => {
              if (this.pasiVisible && !this.animActive && !this.saActive && !this.sabanaActive) {
                this.startPEAnimation();
              }
            }, [], this);
          } else {
            this.pasiImage.setTexture('pasi');
            this.isPasiPMode = false;
          }
          this.pasiImage.setVisible(true);
          this.resizePasiImage();
        }
      }

      if (pointer.rightButtonDown() && pointer.x > width / 2) {
        if (this.pasiVisible && !this.animActive && !this.saActive && !this.sabanaActive) {
          this.startPasiAnimation();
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
        this.pasiImage.setTexture(`sa${index}`).setVisible(true);
        this.resizePasiImage();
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
        this.pasiImage.setTexture(`sabana${index}`).setVisible(true);
        this.resizePasiImage();
        index++;
        this.time.delayedCall(40, play, [], this);
      } else if (index === 10) {
        this.pasiImage.setTexture(`sabana10`).setVisible(true);
        this.resizePasiImage();
      
        this.time.delayedCall(40, () => {
          this.pasiImage.setVisible(false);
          this.sabanaActive = false;
        }, [], this);
      }
    };
    play();
  }

  startPasiAnimation() {
    this.animActive = true;
    let currentIndex = 1;
    const totalFrames = 10;
    const frameDuration = 40;
    const prefix = this.isPasiPMode ? 'pasip' : 'pasi';

    const updateFrame = () => {
      if (currentIndex <= totalFrames) {
        this.pasiImage.setTexture(`${prefix}${currentIndex}`);
        this.resizePasiImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updateFrame, [], this);
      } else {
        this.animActive = false;
        this.scene.start('pantalla');
      }
    };

    updateFrame();
  }

  startPEAnimation() {
    this.animActive = true;
    let currentIndex = 1;
    const totalFrames = 12;
    const frameDuration = 30;

    const updateFrame = () => {
      if (currentIndex <= totalFrames) {
        this.pasiImage.setTexture(`pe${currentIndex}`);
        this.resizePasiImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updateFrame, [], this);
      } else {
        this.animActive = false;
      }
    };

    updateFrame();
  }

  resizePasiImage() {
    const { width, height } = this.scale;
    const image = this.pasiImage;
    if (!image || !image.texture) return;

    const imgWidth = image.texture.getSourceImage().width;
    const imgHeight = image.texture.getSourceImage().height;
    const scale = Math.max(width / imgWidth, height / imgHeight);
    image.setScale(scale);
    image.setPosition(width / 2, height / 2);
  }
}