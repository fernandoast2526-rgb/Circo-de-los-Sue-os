class Nivel2 extends Phaser.Scene {
    constructor() {
        super({ key: 'Nivel2' });
        this.impactos = 0;
        this.saltando = false;
        this.colisionSeleccionada = null;
        this.puedeSpawnearPesas = true;

        // AJUSTES CONFIGURABLES DEL TRAMPOLÍN
        this.TRAMPOLIN_VELOCIDAD_X = 350;
        this.TRAMPOLIN_VELOCIDAD_Y = -500;

        // Bandera para la caja RB
        this.cajaRbAnimada = false;

        // Nueva habilidad: disparo
        this.habilidadDisparoDesbloqueada = false;
        this.ultimaVezDisparo = 0;
        this.cadenciaDisparo = 500;

        // Villano eliminado
        this.villanoEliminado = false;

        // Lista para gestionar balas activas
        this.balas = [];
        this.pesas = [];
    }

    preload() {
        this.load.path = './assets/';
        this.load.image('fondo2', 'nivel2.jpg');
        this.load.image('piso', 'piso.png');
        this.load.image('perdiste', 'perdiste.png');

        this.load.spritesheet('chico', 'chicoc3.png', { frameWidth: 154, frameHeight: 233 });
        this.load.spritesheet('chicos3', 'chicos3.png', { frameWidth: 1158 / 7, frameHeight: 255 });
        this.load.spritesheet('chicos4', 'chicos4.png', { frameWidth: 1261 / 7, frameHeight: 254 });
        this.load.spritesheet('musculo', 'musculo.png', { frameWidth: 4980 / 13, frameHeight: 396 });
        this.load.spritesheet('pesas', 'pesas.png', { frameWidth: 541 / 7, frameHeight: 75 });

        // Villano: 7 imágenes individuales
        this.load.image('pc1', 'pc1.png');
        this.load.image('pc2', 'pc2.png');
        this.load.image('pc3', 'pc3.png');
        this.load.image('pc4', 'pc4.png');
        this.load.image('pc5', 'pc5.png');
        this.load.image('pc6', 'pc6.png');
        this.load.image('pc7', 'pc7.png');

        // Trampolín: 6 imágenes individuales
        this.load.image('caja1', 'caja1.png');
        this.load.image('caja2', 'caja2.png');
        this.load.image('caja3', 'caja3.png');
        this.load.image('caja4', 'caja4.png');
        this.load.image('caja5', 'caja5.png');
        this.load.image('caja6', 'caja6.png');

        // Caja RB: 5 imágenes (rb1 a rb5)
        this.load.image('rb1', 'rb1.png');
        this.load.image('rb2', 'rb2.png');
        this.load.image('rb3', 'rb3.png');
        this.load.image('rb4', 'rb4.png');
        this.load.image('rb5', 'rb5.png');

        // Disparo
        this.load.image('disparo', 'disparo.png');

        // Musculo herido: 18 frames en una sola imagen de 6900x396
        this.load.spritesheet('musculo1', 'musculo1.png', { frameWidth: 6900 / 18, frameHeight: 396 });
    }

    create() {
        console.log("Nivel2 cargado");

        // ---------------- FONDO ----------------
        const fondo = this.add.image(0, 0, 'fondo2').setOrigin(0);
        let scaleX = this.cameras.main.width / fondo.width;
        let scaleY = this.cameras.main.height / fondo.height;
        fondo.setScale(Math.max(scaleX, scaleY));

        // ---------------- PISO ----------------
        this.pisos = this.physics.add.staticGroup();
        const pisoCollider = this.pisos.create(this.cameras.main.width / 2, this.cameras.main.height - 40, 'piso');
        let escalaSuelo = this.cameras.main.width / pisoCollider.width;
        pisoCollider.setScale(escalaSuelo, 1).refreshBody();
        pisoCollider.body.setSize(pisoCollider.body.width, 100);
        pisoCollider.setVisible(false);
        

        // ---------------- PERSONAJE ----------------
        this.player = this.physics.add.sprite(200, this.cameras.main.height - 300, 'chico').setScale(0.9);
        this.player.body.setSize(154 * 0.65, 233 * 0.65, true);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.pisos);

        // ---------------- ANIMACIONES ----------------
        this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('chico', { start: 0, end: 10 }), frameRate: 12, repeat: -1 });
        this.anims.create({ key: 'jump', frames: this.anims.generateFrameNumbers('chicos3', { start: 0, end: 6 }), frameRate: 12, repeat: 0 });
        this.anims.create({ key: 'subir_anim', frames: this.anims.generateFrameNumbers('chicos4', { start: 0, end: 6 }), frameRate: 12, repeat: 0 });
        this.anims.create({ key: 'musculo_run', frames: this.anims.generateFrameNumbers('musculo', { start: 0, end: 12 }), frameRate: 12, repeat: -1 });
        this.anims.create({ key: 'pesas_anim', frames: this.anims.generateFrameNumbers('pesas', { start: 0, end: 6 }), frameRate: 12, repeat: -1 });

        // Animación de musculo herido (18 frames)
        this.anims.create({
            key: 'musculo_herido',
            frames: this.anims.generateFrameNumbers('musculo1', { start: 0, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        // Villano animado (solo visual)
        this.anims.create({
            key: 'villano_idle',
            frames: [
                { key: 'pc1' }, { key: 'pc2' }, { key: 'pc3' },
                { key: 'pc4' }, { key: 'pc5' }, { key: 'pc6' }, { key: 'pc7' }
            ],
            frameRate: 6,
            repeat: -1
        });

        // Animación del trampolín
        this.anims.create({
            key: 'trampolin_anim',
            frames: [
                { key: 'caja1' }, { key: 'caja2' }, { key: 'caja3' },
                { key: 'caja4' }, { key: 'caja5' }, { key: 'caja6' }
            ],
            frameRate: 8,
            repeat: -1
        });

        // Animación caja RB
        this.anims.create({
            key: 'caja_rb_anim',
            frames: [
                { key: 'rb1' }, { key: 'rb2' }, { key: 'rb3' },
                { key: 'rb4' }, { key: 'rb5' }
            ],
            frameRate: 8,
            repeat: 0
        });

        // ---------------- TECLAS ----------------
        this.keys = this.input.keyboard.addKeys({
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            jump: Phaser.Input.Keyboard.KeyCodes.W,
            subir: Phaser.Input.Keyboard.KeyCodes.SPACE,
            trampolin: Phaser.Input.Keyboard.KeyCodes.S,
            disparo: Phaser.Input.Keyboard.KeyCodes.J
        });

        // ---------------- COLISIONES ----------------
        this.colisiones = this.physics.add.staticGroup();
        const saved = localStorage.getItem('colisionesData');
        this.colisionData = saved ? JSON.parse(saved) : [
            { x: 500, y: 1080, w: 1500, h: 60 },
            { x: 2800, y: 600, w: 1800, h: 50 },
            { x: 190, y: 650, w: 1800, h: 50 },
            { x: 1000, y: 200, w: 2880, h: 50 },
            { x: 3100, y: 250, w: 650, h: 50 },
            { x: 2800, y: 1100, w: 1300, h: 60 }
            
        ];

        this.colisionesSprites = [];
        this.colisionData.forEach((c, index) => {
            let col = this.add.rectangle(c.x, c.y, c.w, c.h, 0xff0000, 0.5);
            this.physics.add.existing(col, true);
            col.body.setSize(c.w, c.h);
            col.body.setOffset(-c.w / 2, -c.h / 2);
            col.setInteractive({ draggable: true, useHandCursor: true });
            col.index = index;
            this.colisiones.add(col);
            this.colisionesSprites.push(col);

            col.on('pointerdown', () => { this.colisionSeleccionada = col; });
        });

        this.physics.add.collider(this.player, this.colisiones);

        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            gameObject.x = dragX;
            gameObject.y = dragY;
            gameObject.body.position.x = dragX - gameObject.width / 2;
            gameObject.body.position.y = dragY - gameObject.height / 2;
            gameObject.body.updateFromGameObject();

            const idx = gameObject.index;
            this.colisionData[idx].x = dragX;
            this.colisionData[idx].y = dragY;
            localStorage.setItem('colisionesData', JSON.stringify(this.colisionData));
        });

        this.input.keyboard.on('keydown', (event) => {
            if (!this.colisionSeleccionada) return;
            const step = 5;
            const idx = this.colisionSeleccionada.index;

            if (event.code === 'ArrowUp') this.colisionSeleccionada.height += step;
            if (event.code === 'ArrowDown') this.colisionSeleccionada.height = Math.max(10, this.colisionSeleccionada.height - step);
            if (event.code === 'ArrowRight') this.colisionSeleccionada.width += step;
            if (event.code === 'ArrowLeft') this.colisionSeleccionada.width = Math.max(10, this.colisionSeleccionada.width - step);

            this.colisionSeleccionada.body.setSize(this.colisionSeleccionada.width, this.colisionSeleccionada.height);
            this.colisionSeleccionada.body.setOffset(-this.colisionSeleccionada.width / 2, -this.colisionSeleccionada.height / 2);
            this.colisionSeleccionada.body.position.x = this.colisionSeleccionada.x - this.colisionSeleccionada.width / 2;
            this.colisionSeleccionada.body.position.y = this.colisionSeleccionada.y - this.colisionSeleccionada.height / 2;
            this.colisionSeleccionada.body.updateFromGameObject();

            this.colisionData[idx].w = this.colisionSeleccionada.width;
            this.colisionData[idx].h = this.colisionSeleccionada.height;
            localStorage.setItem('colisionesData', JSON.stringify(this.colisionData));
        });

        // ---------------- ESCALERAS ----------------
        this.escaleras = this.add.group();
        this.crearEscalera(70, this.cameras.main.height - 250, 120, 400);
        this.crearEscalera(3400, this.cameras.main.height - 700, 120, 550);

        // ---------------- NPC MUSCULO ----------------
        this.npc = this.physics.add.sprite(1720, this.cameras.main.height - 30000, 'musculo').setScale(0.9);
        this.npc.setCollideWorldBounds(true);
        this.npc.body.setBounce(0.2);
        this.physics.add.collider(this.npc, this.pisos);
        this.physics.add.collider(this.npc, this.colisiones);
        this.npc.play('musculo_run');
        this.npc.velocidad = 0;
        this.npc.direccion = 1;
        this.npc.esperando = false;

        this.npc.on('animationupdate', () => {
            if (this.npc.anims.currentFrame.index === 12 && !this.npc.esperando) {
                if (this.puedeSpawnearPesas) {
                    this.spawnPesas();
                    this.puedeSpawnearPesas = false;
                    this.time.delayedCall(3000, () => this.puedeSpawnearPesas = true);
                }
                this.npc.esperando = true;
                this.npc.anims.pause();
                this.time.delayedCall(2000, () => { this.npc.esperando = false; this.npc.anims.resume(); });
            }
        });

        // ---------------- VILLANO: ANIMACIÓN VISUAL + COLISIÓN ESTÁTICA ----------------
        const villanoX = 1600;
        const villanoY = this.cameras.main.height - 1020;
        const villanoW = 100;
        const villanoH = 150;

        // Animación visual (sin física)
        this.villanoSprite = this.add.sprite(villanoX, villanoY, 'pc1').setScale(0.1);
        this.villanoSprite.play('villano_idle');

        // Colisión estática asociada
        this.villanoColision = this.add.rectangle(villanoX, villanoY, villanoW, villanoH, 0xff00ff, 0.0);
        this.physics.add.existing(this.villanoColision, true);
        this.villanoColision.body.setSize(villanoW, villanoH);
        this.villanoColision.body.setOffset(-villanoW / 2, -villanoH / 2);
        this.physics.add.collider(this.player, this.villanoColision, this.checkFrontCollision, null, this);

        // ---------------- CAJA RB ----------------
        this.cajaRb = this.physics.add.sprite(3000, this.cameras.main.height - 100, 'rb1').setScale(0.2);
        this.cajaRb.setImmovable(true);
        this.cajaRb.body.setAllowGravity(false);
        this.cajaRb.body.setSize(100, 100);
        this.physics.add.overlap(this.player, this.cajaRb, this.activarCajaRb, null, this);

        // ---------------- TRAMPOLÍN ----------------
        this.trampolines = this.physics.add.staticGroup();
        this.crearTrampolin(1500, this.cameras.main.height - 430, 'trampolin_anim', 0.1);
    }

    crearEscalera(x, y, width, height) {
        let esc = this.add.rectangle(x, y, width, height, 0x00ff00, 0.3);
        this.physics.add.existing(esc, true);
        esc.body.setSize(width, height);
        esc.body.setOffset(-width / 2, -height / 2);
        this.escaleras.add(esc);
    }

    crearTrampolin(x, y, animKey, scale = 1) {
        const ANCHO_ORIGINAL = 200;
        const ALTO_ORIGINAL = 100;

        let tramp = this.add.sprite(x, y, 'caja1');
        tramp.setScale(scale);
        tramp.setOrigin(0.5, 1);
        tramp.play(animKey);

        this.physics.add.existing(tramp, true);
        tramp.body.setSize(ANCHO_ORIGINAL * scale, ALTO_ORIGINAL * scale);
        tramp.body.setOffset(
            (ANCHO_ORIGINAL * (1 - scale)) / 2,
            ALTO_ORIGINAL * (1 - scale)
        );

        this.trampolines.add(tramp);
    }

    spawnPesas() {
        let direccion = this.npc.x < this.player.x ? 1 : -1;

        this.pesas = this.physics.add.sprite(this.npc.x + 80 * direccion, this.npc.y - 200, 'pesas').setScale(0.9);
        this.pesas.setVelocityX(200 * direccion);
        this.pesas.setBounce(0.3);
        this.pesas.setCollideWorldBounds(true);
        this.pesas.play('pesas_anim');
        this.physics.add.collider(this.pesas, this.pisos);
        this.physics.add.collider(this.pesas, this.colisiones);
        this.physics.add.overlap(this.pesas, this.player, this.tocarPesas, null, this);
    }

    tocarPesas(player, pesa) {
        this.aplicarDañoParpadeo(player);
        this.impactos++;
        if (this.impactos >= 5) this.mostrarPerdiste();
        pesa.destroy();
    }

    aplicarDañoParpadeo(objeto) {
        if (!objeto || !objeto.active) return;
        objeto.setTint(0xff0000);
        objeto.alpha = 0.5;
        this.time.delayedCall(1500, () => {
            if (objeto && objeto.active) {
                objeto.clearTint();
                objeto.alpha = 1;
            }
        });
    }

    checkFrontCollision(player, villano) {
        const playerFacingRight = !player.flipX;
        const playerToLeftOfVillano = player.x < villano.x;
        const playerToRightOfVillano = player.x > villano.x;

        let isFacingVillano = false;

        if (playerFacingRight && playerToLeftOfVillano) {
            isFacingVillano = true;
        } else if (!playerFacingRight && playerToRightOfVillano) {
            isFacingVillano = true;
        }

        const verticalDistance = Math.abs(player.y - villano.y);
        const maxVerticalDistance = 150;

        if (isFacingVillano && verticalDistance < maxVerticalDistance) {
            console.log("Muerte por payaso de frente!");
            this.mostrarPerdiste();
        }
    }

    activarCajaRb(player, caja) {
        if (this.cajaRbAnimada) return;

        console.log("Caja RB activada: habilidad de disparo desbloqueada");
        this.cajaRbAnimada = true;
        this.habilidadDisparoDesbloqueada = true;

        this.cajaRb.play('caja_rb_anim');
        this.cajaRb.once('animationcomplete', () => {
            this.cajaRb.setTexture('rb5');
        });
    }

    disparar() {
        if (!this.habilidadDisparoDesbloqueada) return;

        const tiempoActual = this.time.now;
        if (tiempoActual - this.ultimaVezDisparo < this.cadenciaDisparo) return;

        this.ultimaVezDisparo = tiempoActual;

        const direccion = this.player.flipX ? -1 : 1;
        const x = this.player.x + (direccion * 40);
        const y = this.player.y;

        // Crear bala como "personaje"
        let bala = this.physics.add.sprite(x, y, 'disparo').setScale(0.5);
        bala.setVelocityX(direccion * 600);
        bala.setVelocityY(0);
        bala.body.setAllowGravity(false);
        bala.body.setSize(16, 8, 0, 0);
        bala.tiempoCreacion = this.time.now;

        this.balas.push(bala);

        // Colisiones
        this.physics.add.collider(bala, this.pisos, this.destruirpesas, null, this);
        this.physics.add.collider(bala, this.pisos, this.destruirBala, null, this);
        this.physics.add.collider(bala, this.colisiones, this.destruirBala, null, this);
        this.physics.add.overlap(bala, this.npc, this.disparoImpactaMusculo, null, this);
        if (!this.villanoEliminado && this.villanoColision) {
            this.physics.add.overlap(bala, this.villanoColision, this.disparoImpactaVillano, null, this);
        }
    }

    destruirpesas(pesas) {
        if (pesas && pesas.active) {
            pesas.destroy();
            const index = this.pesas.indexOf(pesas);
            if (index !== -1) this.pesas.splice(index, 1);
        }
    }

    destruirBala(bala) {
        if (bala && bala.active) {
            bala.destroy();
            const index = this.balas.indexOf(bala);
            if (index !== -1) this.balas.splice(index, 1);
        }
    }

    disparoImpactaMusculo(bala, npc) {
        this.destruirBala(bala);
        this.aplicarDañoParpadeo(npc);
    }

    disparoImpactaVillano(bala, villanoCol) {
        if (this.villanoEliminado) {
            this.destruirBala(bala);
            return;
        }

        this.villanoEliminado = true;
        this.destruirBala(bala);
        this.aplicarDañoParpadeo(this.villanoSprite);

        // Eliminar elementos del villano
        if (this.villanoColision) {
            this.villanoColision.destroy();
            this.villanoColision = null;
        }
        if (this.villanoSprite) {
            this.villanoSprite.destroy();
            this.villanoSprite = null;
        }

        // Crear escalera
        const escaleraX = villanoCol.x;
        const escaleraY = villanoCol.y;
        const escaleraW = 120;
        const escaleraH = 400;
        this.crearEscalera(escaleraX, escaleraY, escaleraW, escaleraH);
    }

    mostrarPerdiste() {
        this.physics.pause();
        let fondoPerdiste = this.add.image(this.cameras.main.width / 2, this.cameras.main.height / 2, 'perdiste');
        fondoPerdiste.setOrigin(0.5, 0.5);
        let volver = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 100, 'Volver a jugar', { fontSize: '32px', fill: '#fff' }).setOrigin(0.5);
        volver.setInteractive().on('pointerdown', () => this.scene.restart());
        let salir = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 160, 'Salir', { fontSize: '32px', fill: '#fff' }).setOrigin(0.5);
        salir.setInteractive().on('pointerdown', () => this.scene.stop());
    }

    update() {
        // -------- MOVIMIENTO JUGADOR --------
        if (this.keys.left.isDown) {
            this.player.setVelocityX(-300);
            if (!this.saltando) this.player.anims.play('walk', true);
            this.player.setFlipX(true);
        }
        else if (this.keys.right.isDown) {
            this.player.setVelocityX(300);
            if (!this.saltando) this.player.anims.play('walk', true);
            this.player.setFlipX(false);
        }
        else {
            this.player.setVelocityX(0);
            if (!this.saltando && this.player.anims.currentAnim?.key === 'walk') {
                this.player.anims.stop();
            }
        }

        if (this.keys.jump.isDown && this.player.body.touching.down) {
            this.player.setVelocityY(-350);
            this.player.play('jump');
            this.saltando = true;
            this.player.once('animationcomplete', () => {
                this.saltando = false;
            });
        }

        // Subir escalera
        let enEscalera = this.escaleras.getChildren().some(esc => Phaser.Geom.Rectangle.Overlaps(this.player.getBounds(), esc.getBounds()));
        if (this.keys.subir.isDown && enEscalera) {
            this.player.setVelocityY(-150);
            if (!this.saltando) this.player.anims.play('subir_anim', true);
        }
        

        // Activar trampolín
        if (this.keys.trampolin.isDown && this.player.body.touching.down) {
            let sobreTrampolin = false;
            this.trampolines.getChildren().forEach(tramp => {
                if (Phaser.Geom.Rectangle.Overlaps(this.player.getBounds(), tramp.getBounds())) {
                    sobreTrampolin = true;
                }
            });
            if (sobreTrampolin) {
                this.player.setVelocityX(this.TRAMPOLIN_VELOCIDAD_X);
                this.player.setVelocityY(this.TRAMPOLIN_VELOCIDAD_Y);
            }
        }

        // Disparo con tecla 
        if (this.keys.disparo.isDown) {
            this.disparar();
        }

        // Movimiento NPC
        this.npc.setVelocityX(this.npc.velocidad * this.npc.direccion);
        if (this.npc.x > 3400) {
            this.npc.direccion = -1;
            this.npc.flipX = true;
        }
        if (this.npc.x < 200) {
            this.npc.direccion = 1;
            this.npc.flipX = false;
        }
        if (this.npc.body.touching.down && Phaser.Math.Between(1, 140) === 1) {
            this.npc.setVelocityY(-300);
        }

         // Destruir balas antiguas (>2000 ms)
        for (let i = this.pesas.length - 1; i >= 0; i--) {
            let pesas = this.pesas[i];
            if (pesas && this.time.now - pesas.tiempoCreacion > 100) {
                this.destruirpesas(pesas);

                
            }
        }

        // Destruir balas antiguas (>2000 ms)
        for (let i = this.balas.length - 1; i >= 0; i--) {
            let balas = this.balas[i];
            if (balas && this.time.now - balas.tiempoCreacion > 2000) {
                this.destruirBala(balas);

                
            }
        }


        
        
    }
    
}

window.Nivel2 = Nivel2;