import Phaser from 'phaser';

/**
 * Specialized version of Phaser's image class for the in-game trash
 */
class Trash extends Phaser.GameObjects.Image {

    constructor(
        scene,   // The scene in which the image is displayed
        x,       // X position of image
        y,       // Y position of image
        texture  // The image itself
    ) {
        super(scene, x, y, texture); // Construct Phaser Image

        // Add image to scene and its physics
        scene.add.existing(this);
        scene.physics.add.existing(this);

        createCrinkleMap(scene);   

        // Add the crinkle map to the image as a filter. Add no displacement or
        // padding, and ensure the object starts uncrinkled.
        this.enableFilters();
        this.crinkleFilter = this.filters.internal.addDisplacement(
            'crinkle-map', 0, 0
        );
        this.crinkleFilter.setPaddingOverride(null);
        this.crinkleFilter.setActive(false);

        // Enable dragging, and initialize the object as not being dragged
        this.setInteractive();
        scene.input.setDraggable(this);
        this.isDragging = false;

        this.on('dragstart',
            /**
             * Set behavior of image when the drag begins
             */
            function () {
                // Update dragging flag
                this.isDragging = true;     
                // Cancels effect of gravity on the object      
                this.body.setAllowGravity(false); 
                // Removes velocity accumulated by gravity
                this.body.setVelocity(0, 0);    
                 // Keeps crinkle when held down  
                this.setCrinkled(true);          
            }
        );

        this.on('drag', 
            /**
             * Set behavior of image when dragged
             * @param {Phaser.Input.Pointer} pointer - The cursor performing 
             * the drag
             * @param {float} dragX - X coordinate that the object has been 
             * dragged to
             * @param {float} dragY - Y coordinate that the object has been 
             * dragged to
             */
            function (pointer, dragX, dragY) {
                // Object moves with the cursor as it is dragged
                this.x = dragX;
                this.y = dragY;
            }
        );
    }

    /**
     * Toggle crinkled status, and enable/disable the filter accordingly
     * @param {boolean} isCrinkled 
     */
    setCrinkled(isCrinkled) {

        if (isCrinkled) {

            // Fine-tune the alignment of the filter
            this.crinkleFilter.x = 0.04; 
            this.crinkleFilter.y = 0.04;

            this.crinkleFilter.setActive(true);

        } else {
            this.crinkleFilter.x = 0.0;
            this.crinkleFilter.y = 0.0;
            this.crinkleFilter.setActive(false);
        }
    }

    /**
     * Adds a trash icon to the screen
     * @param {list[string]} keys - references to trash image files
     * @param {float} x - x position at which new trash will appear
     * @param {float} y - y position at which new trash will appear
     */
    spawn(keys, x, y) {
        this.setCrinkled(false);
        let index = Math.floor(Math.random() * keys.length); 
        this.setTexture(keys[index]);
        this.setX(x);
        this.setY(y);

        // Scale the trash to uniform size
        const maxSize = 250;
        let scale = Math.min(
            maxSize / this.width, 
            maxSize / this.height, 
            0.5
        );
        this.setScale(scale); 

        this.body.setVelocity(0, 0); // Reset velocity
    }
}

/**
 * creates a crinkle map texture which can be applied to images in the scene
 * @param {Phaser.Scene} scene - The scene for which the crinkle map is being 
 * created
 * @returns none (exits early if crinkle map already exists)
 */
function createCrinkleMap(scene) {

    // Exit early if crinkle map already exists
    if (scene.textures.exists('crinkle-map')) {
        return;
    }   

    // Create canvas for texture and save it to an index
    const size = 128;
    const texture = scene.textures.createCanvas(
        'crinkle-map',
        size,
        size
    );

    // Generate crinkle map texture by calculating pixel colors
    const context = texture.getContext();
    const pixels = context.createImageData(size, size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const index = (y * size + x) * 4;
            const arcsin = Math.asin(Math.sin(x * 0.18 + y * 0.10));
            const horizontalFold = (2 / Math.PI) * arcsin;
            arcsin = Math.asin(Math.sin(y * 0.21 - x * 0.08))
            const verticalFold = (2 / Math.PI) * arcsin; 
            pixels.data[index] = Math.round(128 + horizontalFold * 110);
            pixels.data[index + 1] = Math.round(128 + verticalFold * 110);
            pixels.data[index + 2] = 128;
            pixels.data[index + 3] = 255; // Don't change transparency
        }
    }

    // Add pixel data to canvas and refresh the texture
    context.putImageData(pixels, 0, 0);
    texture.refresh();
}

export {Trash};
