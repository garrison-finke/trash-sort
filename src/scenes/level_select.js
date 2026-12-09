import Phaser from 'phaser';
import {colors} from '../colors.js';
import {Button} from '../button.js';
import {levelDetails} from '../levels.js';
import { preloadSound } from '../preloading.js';

class LevelSelectScene extends Phaser.Scene {

    preload() {
        this.click = preloadSound(this)[0];
    }

    create() {
        let levelSelect = this;
        const width = levelSelect.scale.width;
        const centerX = width / 2; 

        levelSelect.add.text(centerX, 150, 'Location Select', {
                fontFamily: 'avenir_regular',
                fontSize: '48px',
                color: Phaser.Display.Color.IntegerToColor(colors.black).rgba
            }
        ).setOrigin(0.5);

        let buttonY = 290; // first level button position

        // Object.entries gives each level key and its settings
        for (let [levelKey, details] of Object.entries(levelDetails)) {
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

            levelButton.on('pointerdown', function () {
                levelSelect.sound.play(levelSelect.click);

                // The registry stores data that other scenes can access.
                // Remember this choice for starting and replaying the game.
                levelSelect.registry.set('selectedLevel', levelKey);

                levelSelect.scene.start('game');
            });

            levelSelect.add.existing(levelButton);

            buttonY += 95;
        }

        let backButton = new Button(levelSelect, centerX, 750, 'BACK');

        backButton.on('pointerdown', function () {
                levelSelect.sound.play(levelSelect.click);
                levelSelect.scene.start('menu');
            });
        levelSelect.add.existing(backButton);
    }
}

export {LevelSelectScene};