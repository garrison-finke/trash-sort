import Phaser from 'phaser';
import {colors} from './colors.js'

/**
 * A reusable, St. Thomas-branded button object based on Phaser's Container class
 */
class Button extends Phaser.GameObjects.Container {
    constructor(
        scene,                                    // The scene in which the button resides
        x,                                        // The x position of the button
        y,                                        // The y position of the button
        label,                                    // The button text
        pointeroutFont = 'avenir_regular',        // The font of the button text when not being hovered over
        pointeroutColor = colors.white,           // The color of the main area of the button when not being hovered over
        pointeroverFont = 'avenir_demi',          // The font that the button text changes to when hovered over
        pointeroverColor = colors.mediumPurple50, // The color the main area of the button changes to when hovered over
        fontSize = '48px',                        // The button text's font size
        fontColor = colors.black,                 // The color of the button text
        borderColor = colors.darkPurple,          // The border color of the button
        borderThickness = 4,                      // The thickness of the border
        horizontalPadding = 20,                   // Horizontal padding added to the button
        verticalPadding = 10                      // Vertical padding added to the button
    ) {
        super(scene);

        // Create button text
        let text = scene.add.text(0, 0, label, {
            fontFamily: pointeroutFont,
            fontSize: fontSize,
            color: Phaser.Display.Color.IntegerToColor(fontColor).rgba,
        }).setOrigin(0.5);

        // Create button box
        let box = scene.add.rectangle(0, 0, 
            text.width + horizontalPadding, 
            text.height + verticalPadding,
            pointeroutColor, 1
        ).setStrokeStyle(borderThickness, borderColor);

        // Set position of button
        this.setX(x);
        this.setY(y);

        // Add box and text to button
        this.add(box);
        this.add(text);

        // Allow the button to be clicked
        this.setInteractive(
            new Phaser.Geom.Rectangle(
                -1 * box.width / 2, 
                -1 * box.height / 2, 
                box.width, 
                box.height
            ), Phaser.Geom.Rectangle.Contains
        );

        this.on('pointerover',
            /**
             * Set behavior of button when it starts being hovered over
             * @param {Phaser.Input.Pointer} pointer - the cursor
             */ 
            function (pointer) {
                box.setFillStyle(pointeroverColor);
                text.setFontFamily(pointeroverFont);
            }
        );

        this.on('pointerout', 
            /**
             * Set behavior of button when it stops being hovered over
             * @param {Phaser.Input.Pointer} pointer - the cursor
             */
            function (pointer) {
                box.setFillStyle(pointeroutColor);
                text.setFontFamily(pointeroutFont);
            }
        );
    }

}

export {Button};