import Phaser from 'phaser';
import {MenuScene} from './scenes/menu.js';
import {GameScene} from './scenes/game.js';
import {GameOverScene} from './scenes/game_over.js';
import {LevelSelectScene} from './scenes/level_select.js';
import {GalleryScene} from './scenes/gallery.js';
import {HowToPlayScene} from './scenes/how_to_play.js';
import {colors} from './colors.js';


/**
 * Entry point to the program. Sets the basic properties of the game as a whole
 * and constructs/indexes each of the scenes.
 */
new Phaser.Game({
    type: Phaser.AUTO,
    width: 1200,
    height: 900,
    backgroundColor: colors.mediumPurple10,
    scene: [
        new MenuScene('menu'), 
        new GameScene('game'), 
        new GameOverScene('game_over'), 
        new LevelSelectScene('level_select'),
        new GalleryScene('gallery'),
        new HowToPlayScene('how_to_play')
    ],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: {y: 100},
            debug: false
        }
    },
});