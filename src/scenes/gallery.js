import Phaser from 'phaser';
import { colors } from '../colors.js'
import { Button } from '../button.js';
import { preloadTrash, preloadSound } from '../preloading.js';
import { trashInfo } from '../trashInfo.js';


class GalleryScene extends Phaser.Scene {

    constructor(key) {
        super(key);     // Construct the Phaser Scene
        this.keys = []; // The list of keys for trash images
    }

    // Load the trash icons and click sound into the scene
    preload() {
        this.keys = preloadTrash(this);
        this.click = preloadSound(this)[0];
    }

    create() {

        let gallery = this;
        
        // Save width and x coordinate of center
        const width = gallery.scale.width;
        const centerX = width / 2;

        // Set other appearance parameters
        const buttonSpacing = width / 4;
        const descriptionWidth = width * 0.85;
        const descriptionLeft = centerX - descriptionWidth / 2;

        // Collection of items currently displayed in the gallery
        gallery.itemImages = gallery.add.group();

        // Outline that moves to the selected item.
        gallery.selectionOutline = gallery.add.rectangle(
            0, 0, 150, 120
        );
        gallery.selectionOutline.setStrokeStyle(3, colors.mediumPurple0);
        gallery.selectionOutline.setVisible(false);

        // Background for the description area.
        gallery.add.rectangle(
            centerX, 690, descriptionWidth, 200, colors.coolGray10, 0.65
        ).setStrokeStyle(2, colors.black);
            
        // Create field for selected item's name.
        gallery.itemNameText = gallery.add.text(
            descriptionLeft + 30, 610, 'Select an item', {
            fontFamily: 'avenir_regular',
            fontSize: '28px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba
        });

        // Create field for selected item's description.
        gallery.itemDescriptionText = gallery.add.text(
            descriptionLeft + 30, 655, 
            'Click an item to learn how to sort it.', {
            fontFamily: 'avenir_regular',
            fontSize: '22px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba,
            wordWrap: {
                width: descriptionWidth - 60
            }
        });

        // Add scene header text
        gallery.add.text(centerX, 80, 'TRASH GALLERY', {
            fontFamily: 'avenir_regular',
            fontSize: '48px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba
        }).setOrigin(0.5);


        // Create "Trash" button, set its behavior, and add it to the gallery 
        // scene
        let trashButton = new Button(
            gallery, 
            buttonSpacing * 0.5, 170, 
            'Trash'
        );
        trashButton.on('pointerdown',
            /**
             *  Play click sound and show trash items
             */
            function () {
                gallery.sound.play(gallery.click);
                gallery.showItems('trash');
            }
        );
        gallery.add.existing(trashButton);

        // Create "Recycling" button, set its behavior, and add it to the gallery 
        // scene
        let recyclingButton = new Button(
            gallery, 
            buttonSpacing * 1.5, 
            170, 
            'Recycling'
        );
        recyclingButton.on('pointerdown',
            /**
             * Play click sound and show recycling items
             */
            function () {
                gallery.sound.play(gallery.click);
                gallery.showItems('recycling');
            }
        );
        gallery.add.existing(recyclingButton);
        
        // Create "Organics" button, set its behavior, and add it to the gallery 
        // scene
        let organicsButton = new Button(
            gallery, 
            buttonSpacing * 2.5,
             170, 
             'Organics'
        );
        organicsButton.on('pointerdown',
            /**
             * Play click sound and show recycling items
             */
            function () {
                gallery.sound.play(gallery.click);
                gallery.showItems('organics');
            }
        );
        gallery.add.existing(organicsButton);

        
        // Create "Specialty" button, set its behavior, and add it to the 
        // gallery scene
        let specialtyButton = new Button(
            gallery, 
            buttonSpacing * 3.5, 
            170, 
            'Specialty'
        );
        specialtyButton.on('pointerdown',
            /**
             * Play click sound and show specialty items
             */
            function () {
                gallery.sound.play(gallery.click);
                gallery.showItems('specialty');
            }
        );
        gallery.add.existing(specialtyButton);

        // Create "BACK" button, set its behavior, and add it to the gallery 
        // scene
        let backButton = new Button(gallery, centerX, 840, 'BACK');
        backButton.on('pointerdown',
            /**
             * Play click sound and switch to the menu scene
             */
            function () {
                gallery.sound.play(gallery.click);
                gallery.scene.start('menu');
            }
        );
        gallery.add.existing(backButton);
    }

    /**
     * Show the trash items corresponding to the selected type
     * @param {char} category - The character corresponding to the selected 
     * trash type
     */
    showItems(category) {

        let gallery = this;

        // Set constants used for spacing items in the gallery
        const width = gallery.scale.width;
        const columns = 6;
        const xSpacing = width / columns;
        const ySpacing = 130;

        // Reset the previous selection when switching categories.
        gallery.selectionOutline.setVisible(false);
        gallery.itemNameText.setText('Select an item');
        gallery.itemDescriptionText.setText(
            'Click an item to learn how to sort it.'
        );

        // Remove and destroy the images from the previous category.
        gallery.itemImages.clear(true, true);

        // Find the image keys belonging to this category.
        let items = gallery.keys.filter(function (key) {
            return key.startsWith(category + '-');
        });

        // Display up to {columns} items per row
        for (let i = 0; i < items.length; i++) {
            let column = i % columns;
            let row = Math.floor(i / columns);

            // Determine num items in current row
            let itemsInRow = Math.min(
                columns,
                items.length - row * columns
            );

            // Center current row
            let startX = (width - (itemsInRow - 1) * xSpacing) / 2;
            
            // Calculate x and y coordinates of the image and add it to the 
            // gallery
            let x = startX + column * xSpacing;
            let y = 270 + row * ySpacing;
            let image = gallery.add.image(x, y, items[i]);

            // Fit inside a 150 × 130 area without stretching the image.
            let scale = Math.min(
                (xSpacing - 20) / image.width,
                (ySpacing - 10) / image.height
            );

            image.setScale(scale);

            // Allow trash items to be clicked
            image.setInteractive({ useHandCursor: true });
            image.on('pointerdown', 
                /**
                 * Set behavior on click
                 */
                function () {
                    // Show newly selected item description
                    gallery.showDescription(image.texture.key);
                    // Move the outline to the selected image. 
                    gallery.selectionOutline.setPosition(image.x, image.y); 
                    gallery.selectionOutline.setVisible(true);
                }
            );

            gallery.itemImages.add(image);
        }
    }

    /**
     * Show the description for the selected trash item
     * @param {String} key - the index of the selected trash item
     */
    showDescription(key) {
        let gallery = this;
        // Access the information for the selected item
        let info = trashInfo[key];
        // Play click sound
        gallery.sound.play(gallery.click);
        // Update the text showing the selected item's name                
        gallery.itemNameText.setText(info.name);  
        // Update the text showing the selected item's description             
        gallery.itemDescriptionText.setText(info.description);
    }
}

export { GalleryScene };