class PantallaScene extends Phaser.Scene {
  constructor() {
    super('pantalla');
    this.pantallaImage = null;
    this.pantallaVisible = false;
    this.animActive = false;
    this.gameEnded = false;
    this.xTimer = null;
    this.saActive = false;
    this.sabanaActive = false;
  }

  preload() {
    this.load.image('p6', 'assets/p6.png');
    this.load.image('pantalla', 'assets/pantalla.png');

    for (let i = 1; i <= 16; i++) {
      this.load.image(`pantalla${i}`, `assets/pantalla${i}.png`);
    }

    for (let i = 1; i <= 6; i++) {
      this.load.image(`x${i}`, `assets/x${i}.png`);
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

    this.pantallaImage = this.add.image(width / 2, height / 2, 'pantalla');
    this.pantallaImage.setDisplaySize(width, height).setScrollFactor(0).setDepth(20);
    this.pantallaImage.setVisible(false);

    const returnData = this.registry.get('returnFromScene');
    if (returnData && returnData.fromScene) {
      this.playReverseAnimation(returnData.fromScene);
    }

    this.input.on('pointerdown', (pointer) => {
      if (this.gameEnded) return;

      if (pointer.leftButtonDown()) {
        this.pantallaVisible = !this.pantallaVisible;
        this.pantallaImage.setVisible(this.pantallaVisible);

        if (this.pantallaVisible) {
          this.restartXTimer();
        } else {
          if (this.xTimer) {
            this.xTimer.remove();
            this.xTimer = null;
          }
        }
      }

      if (pointer.rightButtonDown()) {
        if (pointer.x < width / 2) {
          if (!this.animActive && !this.saActive && !this.sabanaActive) {
            this.startForwardAnimation(9, 16, 'pasi');
          }
        } else {
          if (!this.animActive && !this.saActive && !this.sabanaActive) {
            this.startForwardAnimation(1, 8, 'cocina');
          }
        }
      }
    });

    this.keyC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
  }

  update() {
    if (this.gameEnded) return;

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
        this.pantallaImage.setTexture(`sa${index}`).setVisible(true);
        this.resizePantallaImage();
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
        this.pantallaImage.setTexture(`sabana${index}`).setVisible(true);
        this.resizePantallaImage();
        index++;
        this.time.delayedCall(40, play, [], this);
      } else if (index === 10) {
        this.pantallaImage.setTexture(`sabana10`).setVisible(true);
        this.resizePantallaImage();
        this.time.delayedCall(40, () => {
          this.pantallaImage.setVisible(false);
          this.sabanaActive = false;
        }, [], this);
      }
    };
    play();
  }

  restartXTimer() {
    if (this.xTimer) {
      this.xTimer.remove();
    }
    this.xTimer = this.time.addEvent({
      delay: 5000,
      callback: this.checkAndPlayXAnimation,
      callbackScope: this,
      loop: false
    });
  }

  checkAndPlayXAnimation() {
    if (this.gameEnded || !this.pantallaVisible || this.animActive || this.saActive || this.sabanaActive) return;
    this.playXAnimation();
  }

  playXAnimation() {
    this.animActive = true;
    let currentIndex = 1;
    const totalFrames = 6;
    const frameDuration = 30;

    const updateFrame = () => {
      if (currentIndex <= totalFrames) {
        this.pantallaImage.setTexture(`x${currentIndex}`);
        this.resizePantallaImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updateFrame, [], this);
      } else {
        this.time.delayedCall(1000, () => {
          if (this.pantallaVisible && !this.gameEnded && !this.saActive && !this.sabanaActive) {
            this.playPEAnimation();
          } else {
            this.animActive = false;
            this.pantallaImage.setTexture('pantalla');
            this.resizePantallaImage();
          }
        }, [], this);
      }
    };

    updateFrame();
  }

  playPEAnimation() {
    let currentIndex = 1;
    const totalFrames = 12;
    const frameDuration = 30;

    const updatePEFrame = () => {
      if (currentIndex <= totalFrames) {
        this.pantallaImage.setTexture(`pe${currentIndex}`);
        this.resizePantallaImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updatePEFrame, [], this);
      } else {
        this.gameEnded = true;
        this.animActive = false;
      }
    };

    updatePEFrame();
  }

  startForwardAnimation(startIndex, endIndex, nextSceneKey) {
    if (this.gameEnded) return;
    this.animActive = true;
    let currentIndex = startIndex;
    const frameDuration = 40;

    const updateFrame = () => {
      if (currentIndex <= endIndex) {
        this.pantallaImage.setTexture(`pantalla${currentIndex}`);
        this.pantallaImage.setVisible(true);
        this.resizePantallaImage();
        currentIndex++;
        this.time.delayedCall(frameDuration, updateFrame, [], this);
      } else {
        this.animActive = false;
        this.registry.set('returnFromScene', { fromScene: nextSceneKey });
        this.scene.start(nextSceneKey);
      }
    };

    updateFrame();
  }

  playReverseAnimation(fromScene) {
    if (this.gameEnded) return;
    this.animActive = true;

    let sequence = [];
    if (fromScene === 'cocina') {
      sequence = Array.from({ length: 8 }, (_, i) => 8 - i);
    } else if (fromScene === 'pasi') {
      sequence = Array.from({ length: 8 }, (_, i) => 16 - i);
    }

    let index = 0;
    const frameDuration = 40;

    const playReverseFrame = () => {
      if (index < sequence.length) {
        this.pantallaImage.setTexture(`pantalla${sequence[index]}`);
        this.pantallaImage.setVisible(true);
        this.resizePantallaImage();
        index++;
        this.time.delayedCall(frameDuration, playReverseFrame, [], this);
      } else {
        this.animActive = false;
        this.pantallaImage.setTexture('pantalla');
        this.resizePantallaImage();
        this.registry.remove('returnFromScene');
      }
    };

    playReverseFrame();
  }

  resizePantallaImage() {
    const { width, height } = this.scale;
    const image = this.pantallaImage;
    if (!image || !image.texture) return;

    const imgWidth = image.width;
    const imgHeight = image.height;
    const scale = Math.max(width / imgWidth, height / imgHeight);
    image.setScale(scale);
    image.setPosition(width / 2, height / 2);
  }
}