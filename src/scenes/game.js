import Phaser from 'phaser';
import {preloadTrash, preloadBins, preloadSound} from '../preloading.js';
import {colors} from '../colors.js'
import {Trash} from '../trash.js';
import {levelItems, levelDetails} from '../levels.js';

class GameScene extends Phaser.Scene {

    constructor(key) {
        super(key);                // Construct the Phaser scene
        this.keys = [];            // Array for the names of the trash images
        this.soundKeys = [];       // Array for the names of the sound effects
        this.scoreText;            // Text representation of the current score
        this.livesText;            // Text representaiton of the current lives
        this.recyclingBin;         // The recycling bin image
        this.organicsBin;          // The compost bin image
        this.specialtyBin;         // The specialty bin image
        this.trashBin;             // The trash bin image
        // The base speed of the trash moving to the side
        this.moveSpeed = 750;      
        // The speed of the trash falling if being fast dropped
        this.fastDropSpeed = 1000; 
    }

    init() {

        // Initialize game over state
        this.roundEnded = false;

        // Initialize values for score and lives
        this.score = 0;
        this.lives = 3;

        // Set up score cookie
        document.cookie = "score=" + this.score;

        // Retrieve the level chosen in the level selection scene.
        const savedLevel = this.registry.get('selectedLevel');     
        
        // Set selected level to location name or 'regular' for general game
        if (Object.prototype.hasOwnProperty.call(levelItems, savedLevel)) {
            this.selectedLevel = savedLevel;
        } else {
            this.selectedLevel = 'regular';
        }

        // Store selected level so Play Again can reuse it.
        this.registry.set('selectedLevel', this.selectedLevel);

        const details = levelDetails[this.selectedLevel];

        // Set background color of scene based on level selection
        document.body.style.backgroundColor = details.backgroundColor;

        // Set background image of scene based on level selection
        if (details.image) {
            const imageUrl = import.meta.env.BASE_URL + details.image;
            document.body.style.backgroundImage = 'url("' + imageUrl + '")';
        } else {
            document.body.style.backgroundImage = 'none';
        }
    }

    // Load trash images, bin images and sounds
    preload() {
        this.keys = preloadTrash(this);
        preloadBins(this);
        this.soundKeys = preloadSound(this);
    }

    create() {

        let game = this;

        // Save width and x coordinate of the center
        const width = game.scale.width;
        const binSpacing = (width - 200) / 3;

        // Get items for the selected level
        const configuredItems = levelItems[game.selectedLevel];

        game.availableKeys = game.keys.filter(
            /**
             * Determine which keys belong to the level and make sure that they 
             * exist
             * @param {String} key - the key to be checked
             * @returns true if the key belongs to the level and the texture 
             * exists, false otherwise
             */
            function (key) {
                let belongsToLevel = false;

                if (configuredItems === null) {
                    belongsToLevel = true;
                } else {
                    belongsToLevel = configuredItems.includes(key);
                }

                return belongsToLevel && game.textures.exists(key);
            }
        );

        // Create each of the bins and add them to the bottom of the game scene
        let recyclingBin = new Phaser.GameObjects.Image(
            this, 
            100,
            750, 
            'recycling-bin'
        );
        let organicsBin = new Phaser.GameObjects.Image(
            this, 
            100 + binSpacing, 
            750, 
            'organics-bin'
        );
        let specialtyBin = new Phaser.GameObjects.Image(
            this, 
            100 + binSpacing * 2, 
            750, 
            'specialty-bin'
        );
        let trashBin = new Phaser.GameObjects.Image(
            this, 
            width - 100, 
            750, 
            'trash-bin'
        );

        // Scale each of the bins so that they are about the same size
        recyclingBin.setScale(0.33);
        organicsBin.setScale(0.25);
        specialtyBin.setScale(0.40);
        trashBin.setScale(0.25);

        // Add the bins to the scene
        this.add.existing(recyclingBin);
        this.add.existing(organicsBin);
        this.add.existing(specialtyBin);
        this.add.existing(trashBin);

        // 
        this.bins = [
            { image: recyclingBin, category: 'r' },
            { image: organicsBin, category: 'o' },
            { image: specialtyBin, category: 's' },
            { image: trashBin, category: 't' }
        ];

        // Create score label and add it to the scene
        this.scoreText = this.add.text(100, 100, 'Score: ' + this.score, {
            fontFamily: 'avenir_regular',
            fontSize: '24px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba,   
        }).setOrigin(0.5);
        this.add.existing(this.scoreText);

        // Create lives label and add it to the scene
        this.livesText = this.add.text(100, 200, 'Lives: ' + this.lives, {
            fontFamily: 'avenir_regular',
            fontSize: '24px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba,   
        }).setOrigin(0.5);
        this.add.existing(this.livesText)

        // Create the trash object
        this.trash = new Trash(this);

        // Spawn a new piece of trash at the top of the screen
        this.trash.spawn(this.keys, this.scale.width / 2, 10); 

        /*      
        // Debug hitbox visualization. Must delete the block comment method and
        // the one line in update()
        this.showHitboxes = true;
        this.hitboxGraphics = this.add.graphics();
        this.hitboxGraphics.setDepth(100);
        */

        // Add keyboard inputs
        this.moveLeftKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.A
        );
        this.moveRightKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.D
        );
        this.fastDropKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        );

        // Keep the side walls solid and leave the top and bottom open.
        this.physics.world.setBoundsCollision(true, true, false, false);
        this.trash.body.setCollideWorldBounds(true);

        // Set behavior on release
        this.trash.on('dragend', 
            function () {
            game.trash.isDragging = false;         // Update dragging flag
            game.trash.setCrinkled(false);         // Remove crinkle texture
            game.trash.body.setAllowGravity(true); // Let gravity take over again
            game.trySortTrash();                   // Check if trash in bin
        });
    }

    update() {
        
        //this.drawHitboxes(); // only enable if debugging hitboxes
        const fastDropPressed = Phaser.Input.Keyboard.JustDown(this.fastDropKey)

        // Don't update if...
        if (this.roundEnded ||       // The game is over
            !this.trash ||           // There is no trash
            this.trash.isDragging || // The trash is actively being dragged
            this.trySortTrash()) {   // The trash has been placed in a bin: a falling item can land in a bin without a mouse drop.
            return;
        }

        // Check if the trash has fallen out of the bottom of the screen
        if (this.trash.y > this.scale.height) {
            this.updateLives();                                        // Lose a life
            if (!this.roundEnded) {
                this.trash.spawn(this.keys, this.scale.width / 2, 10); // Spawn a new piece of trash
            }
            return; // Don't update
        }


        // Determine the direction the trash is moving
        // Negative for left, positive for right
        let direction = 0;

        if (this.moveLeftKey.isDown) {
            direction -= 1;
        }

        if (this.moveRightKey.isDown) {
            direction += 1;
        }

        // Use the direction and speed to set the right and left velocity
        this.trash.body.setVelocityX(direction * this.moveSpeed);

        // Set the drop speed if the fast drop button is pressed
        if (fastDropPressed) {
            this.trash.body.setVelocityY(this.fastDropSpeed);
        }        
    }

    /**
     * Checks whether the trash has been sorted into a any bin
     * @returns true if the trash was sorted, false otherwise
     */
    trySortTrash() {
        const trashBounds = this.trash.getBounds();

        // For each bin, check whether the trash intersects it
        for (const bin of this.bins) {
            let isInBin = Phaser.Geom.Intersects.RectangleToRectangle(
                trashBounds, bin.image.getBounds()
            );

            if (isInBin) {

                // Check whether the trash is in the correct bin
                this.correctCheck(this.trash, bin.category);

                if (!this.roundEnded) {
                    // Spawn a new trash
                    this.trash.spawn(this.keys, this.scale.width / 2, 10); 
                }

                return true;
            }
        }

        return false;
    }

    /**
     * Check whether the trash is in the correct bin
     * @param {Trash} gameObject - The trash object
     * @param {char} c - The character code for the bin
     */
    correctCheck(gameObject, c) {
        if(gameObject.texture.key[0] == c) {
            // If the trash is in the correct bin, increment score
            this.updateScore(); 
        } else {
            // If the trash isn't in the correct bin, decrement lives
            this.updateLives(); 
        }
    }

    /**
     * Defines behavior if the answer is correct
     */
    updateScore() {
        this.cameras.main.flash(250, 0, 255, 0);        // Flash green
        this.score += 100;                              // Add 100 points
        this.sound.play(this.soundKeys[1]);             // Play correct sound
        this.scoreText.setText('Score: ' + this.score); // Update score text
        document.cookie = "score=" + this.score;        // Update score cookie
    }

    /**
     * Defines behavior if the answer is incorrect
     */
    updateLives() {
        this.cameras.main.flash(250, 255, 0, 0);        // Flash red
        this.lives--;                                   // Subtract one life
        this.sound.play(this.soundKeys[2]);             // Play incorrect sound
        this.livesText.setText('Lives: ' + this.lives); // Update lives text

        // If out of lives, switch to the game over scene
        if (this.lives < 1) {
            this.roundEnded = true;
            this.scene.start('game_over');
        }
    }

    /*
    // Hitbox debugging
    drawHitboxes() {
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
    }
    */
}

export {GameScene};

