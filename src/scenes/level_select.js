import Phaser from 'phaser';
import {colors} from '../colors.js';
import {Button} from '../button.js';
import {levelDetails} from '../levels.js';
import { preloadSound } from '../preloading.js';

class LevelSelectScene extends Phaser.Scene {

    // Load click sound into the scene
    preload() {
        this.click = preloadSound(this)[0];
    }

    create() {


        let levelSelect = this;

        // Save width and x coordinate of center
        const width = levelSelect.scale.width;
        const centerX = width / 2; 

        // Add scene header
        levelSelect.add.text(centerX, 150, 'Location Select', {
                fontFamily: 'avenir_regular',
                fontSize: '48px',
                color: Phaser.Display.Color.IntegerToColor(colors.black).rgba
            }
        ).setOrigin(0.5);

        let buttonY = 290; // Y coordinate of first button

        // Object.entries gives each level key and its settings
        for (let [levelKey, details] of Object.entries(levelDetails)) {

            // Create a button for the current level
            let levelButton = new Button(
                levelSelect,
                centerX,
                buttonY,
                details.label,
                // Keep Button default hover settings.
                undefined,
                undefined,
                undefined,
                undefined,
                // Use smaller text so the building names fit.
                '28px'
            );       

            // Create a button for the current level
            levelButton.on('pointerdown', 
                /**
                 * Play sound, save selection, and switch to the game scene
                 */
                function () {
                    levelSelect.sound.play(levelSelect.click);

                    // The registry stores data that other scenes can access.
                    // Remember this choice for starting and replaying the game.
                    levelSelect.registry.set('selectedLevel', levelKey);

                    levelSelect.scene.start('game');
                }
            );

            // Add button to scene
            levelSelect.add.existing(levelButton);

            // Calculate the next button's y coordinate
            buttonY += 95;
        }

        // Create "BACK" button, set its behavior, and add it to the scene
        let backButton = new Button(levelSelect, centerX, 750, 'BACK');
        backButton.on('pointerdown', 
            /**
             * Play sound and switch to corresponding scene when button is 
             * clicked
             */
            function () {
                levelSelect.sound.play(levelSelect.click);
                levelSelect.scene.start('menu');
            }
        );
        levelSelect.add.existing(backButton);
    }
}

export {LevelSelectScene};