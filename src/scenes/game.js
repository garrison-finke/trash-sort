import Phaser from 'phaser';
import {preloadTrash, preloadBins, preloadSound} from '../preloading.js';
import {colors} from '../colors.js'
import {Trash} from '../trash.js';
import {levelItems, levelDetails} from '../levels.js';

class GameScene extends Phaser.Scene {

    constructor(key) {
        super(key);
        this.keys = [];
        this.soundKeys = [];
        this.scoreText;
        this.livesText;
        this.recyclingBin;
        this.organicsBin;
        this.specialtyBin;
        this.trashBin;
    }

    init() {
        this.score = 0;
        document.cookie = "score=" + this.score;
        this.lives = 3;
        this.roundEnded = false;

        //Retrieve the level chosen in the level selection scene.
        const savedLevel = this.registry.get('selectedLevel');     
        
        if (Object.prototype.hasOwnProperty.call(levelItems, savedLevel)) {
            this.selectedLevel = savedLevel;
        } else {
            this.selectedLevel = 'regular';
        }
        

        // Store choice so Play Again can reuse it.
        this.registry.set('selectedLevel', this.selectedLevel);
        const details = levelDetails[this.selectedLevel];

        // takes care of the background behind the play area
        document.body.style.backgroundColor = details.backgroundColor;

        if (details.image) {
            const imageUrl = import.meta.env.BASE_URL + details.image;
            document.body.style.backgroundImage = 'url("' + imageUrl + '")';
        } else {
            document.body.style.backgroundImage = 'none';
    }
}

    preload() {
        this.keys = preloadTrash(this);
        preloadBins(this);

        this.soundKeys = preloadSound(this);
    }

    create() {
        let game = this;

        const width = game.scale.width;
        const binSpacing = (width - 200) / 3;

       
        const configuredItems = levelItems[game.selectedLevel];

        game.availableKeys = game.keys.filter(function (key) {
        let belongsToLevel = false;

        if (configuredItems === null) {
            belongsToLevel = true;
        } else {
            belongsToLevel = configuredItems.includes(key);
        }

        return belongsToLevel && game.textures.exists(key);
    });

        let recyclingBin = new Phaser.GameObjects.Image(this, 100, 750, 'recycling-bin');
        let organicsBin = new Phaser.GameObjects.Image(this, 100 + binSpacing, 750, 'organics-bin');
        let specialtyBin = new Phaser.GameObjects.Image(this, 100 + binSpacing * 2, 750, 'specialty-bin');
        let trashBin = new Phaser.GameObjects.Image(this, width - 100, 750, 'trash-bin')

        recyclingBin.setScale(0.33);
        organicsBin.setScale(0.25);
        specialtyBin.setScale(0.40);
        trashBin.setScale(0.25);

        this.add.existing(recyclingBin);
        this.add.existing(organicsBin);
        this.add.existing(specialtyBin);
        this.add.existing(trashBin);

        this.bins = [
            { image: recyclingBin, category: 'r' },
            { image: organicsBin, category: 'o' },
            { image: specialtyBin, category: 's' },
            { image: trashBin, category: 't' }
        ];

        this.scoreText = this.add.text(100, 100, 'Score: ' + this.score, {
            fontFamily: 'avenir_regular',
            fontSize: '24px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba,   
        }).setOrigin(0.5);
        this.add.existing(this.scoreText);
        this.livesText = this.add.text(100, 200, 'Lives: ' + this.lives, {
            fontFamily: 'avenir_regular',
            fontSize: '24px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba,   
        }).setOrigin(0.5);
        this.add.existing(this.livesText)

        this.trash = new Trash(this);
        this.trash.spawn(this.keys, this.scale.width / 2, 10); 

/*         // Debug hitbox visualization. Must delete the block comment method and the one line in update()
        this.showHitboxes = true;
        this.hitboxGraphics = this.add.graphics();
        this.hitboxGraphics.setDepth(100); */

        this.moveLeftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.moveRightKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.fastDropKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // Keep the side walls solid and leave the top and bottom open.
        this.physics.world.setBoundsCollision(true, true, false, false);
        this.trash.body.setCollideWorldBounds(true);

        this.trash.on('dragend', function () {
            game.trash.isDragging = false;
            game.trash.setCrinkled(false);
            game.trash.body.setAllowGravity(true);

            game.trySortTrash();
        });
    }

    update() {
        //this.drawHitboxes(); // only enable if debugging hitboxes
        const fastDropPressed = Phaser.Input.Keyboard.JustDown(this.fastDropKey)
        if (this.roundEnded || !this.trash || this.trash.isDragging) {
            return;
        }

        // A falling item can land in a bin without a mouse drop.
        if (this.trySortTrash()) {
            return;
        }

        if (this.trash.y > this.scale.height) {
            this.updateLives();

            if (!this.roundEnded) {
                this.trash.spawn(this.keys, this.scale.width / 2, 10);
            }
            return;
        }
        const moveSpeed = 300;
        const fastDropSpeed = 1000;
        let direction = 0;

        if (this.moveLeftKey.isDown) {
            direction -= 1;
        }

        if (this.moveRightKey.isDown) {
            direction += 1;
        }

        this.trash.body.setVelocityX(direction * moveSpeed);

        if (fastDropPressed) {
            this.trash.body.setVelocityY(fastDropSpeed);
        }        
    }

    trySortTrash() {
        const trashBounds = this.trash.getBounds();

        for (const bin of this.bins) {
            if (Phaser.Geom.Intersects.RectangleToRectangle(
                trashBounds,
                bin.image.getBounds()
            )) {
                this.correctCheck(this.trash, bin.category);

                if (!this.roundEnded) {
                    this.trash.spawn(this.keys, this.scale.width / 2, 10);
                }

                return true;
            }
        }

        return false;
    }

    correctCheck(gameObject, c) {
        if(gameObject.texture.key[0] == c) {
            this.updateScore();
        } else {
            this.updateLives();
        }
    }
    updateScore() {
        this.cameras.main.flash(250, 0, 255, 0);
        this.score += 100;
        this.sound.play(this.soundKeys[1]);
        this.scoreText.setText('Score: ' + this.score);
        document.cookie = "score=" + this.score;
    }
    updateLives() {
        this.cameras.main.flash(250, 255, 0, 0);
        this.lives--;
        this.sound.play(this.soundKeys[2]);
        this.livesText.setText('Lives: ' + this.lives);

        if (this.lives < 1) {
            this.roundEnded = true;
            this.scene.start('game_over');
        }
    }

    // Hitbox debugging
/*     drawHitboxes() {
        this.hitboxGraphics.clear();

        if (!this.showHitboxes) {
            return;
        }

        // Draw the trash hitbox
        const trashBounds = this.trash.getBounds();

        this.hitboxGraphics.lineStyle(2, 0xff0000, 1);
        this.hitboxGraphics.strokeRect(
            trashBounds.x,
            trashBounds.y,
            trashBounds.width,
            trashBounds.height
        );

        // Draw the center of the item
        this.hitboxGraphics.fillStyle(0xff0000, 1);
        this.hitboxGraphics.fillCircle(
            trashBounds.centerX,
            trashBounds.centerY,
            4
        );

        // Draw each bin's hitbox 
        for (const bin of this.bins) {
            const binBounds = bin.image.getBounds();

            this.hitboxGraphics.lineStyle(2, 0x00ff00, 1);
            this.hitboxGraphics.strokeRect(
                binBounds.x,
                binBounds.y,
                binBounds.width,
                binBounds.height
            );
        }
    } */

}

export {GameScene};

