/**
 * js/visualizer.js
 * * Handles all DOM manipulation for the visualization.
 * It is a "dumb" renderer; it just builds an HTML structure
 * based on whatever state object it is given.
 */

export class DOMVisualizer {
    /**
     * Initializes the visualizer and gets the main container element.
     * @param {string} areaId - The ID of the HTML element to draw in.
     * @param {function} onStateJumpCallback - Function to call when a page box is clicked.
     */
    constructor(areaId, onStateJumpCallback) {
        this.area = document.getElementById(areaId);
        if (!this.area) {
            throw new Error(`Simulation area with ID "${areaId}" not found.`);
        }
        this.onStateJump = onStateJumpCallback;
    }

    /**
     * Main drawing function. Clears and redraws the entire simulation area.
     * @param {object} state - The current simulation state from FIFOSimulator.
     * @param {number[]} pageReferences - The full list of page references.
     */
    draw(state, pageReferences) {
        // Clear the area
        this.area.innerHTML = '';

        // Draw components
        this.drawPageReferenceString(pageReferences, state.currentPageIndex);
        this.drawFrames(state.frames, state.highlight);
    }

    /**
     * Draws the full page reference string at the top.
     * @param {number[]} pages - The array of all pages.
     * @param {number} currentIndex - The index of the page currently being processed.
     */
    drawPageReferenceString(pages, currentIndex) {
        const container = document.createElement('div');
        container.className = 'page-string-container';
        
        const title = document.createElement('h4');
        title.textContent = 'Page Reference String:';
        title.style.width = '100%'; // Make title span full width
        title.style.margin = '0 0 10px 0';
        container.appendChild(title);

        for (let i = 0; i < pages.length; i++) {
            const pageBox = document.createElement('div');
            pageBox.className = 'page-box';
            pageBox.textContent = pages[i];
            
            if (i === currentIndex) {
                pageBox.classList.add('active');
            }

            // Add a click listener to jump to the corresponding state.
            // The page at index `i` corresponds to `state[i + 1]`
            // (since state[0] is the initial empty state).
            pageBox.addEventListener('click', () => {
                console.log("hello");
                if (this.onStateJump) {
                    this.onStateJump(i + 1); // Pass the state index
                }
            });
            
            container.appendChild(pageBox);
        }
        
        this.area.appendChild(container);
    }

    /**
     * Draws the memory frames and their contents.
     * @param {number[]} frames - The array representing memory frames.
     * @param {object} highlight - Information about what to highlight.
     */
    drawFrames(frames, highlight) {
        const container = document.createElement('div');
        container.className = 'frames-container';
        
        const title = document.createElement('h4');
        title.textContent = 'Memory Frames:';
        title.style.margin = '0 0 10px 0';
        container.appendChild(title);

        for (let i = 0; i < frames.length; i++) {
            const row = document.createElement('div');
            row.className = 'frame-row';

            // Create label
            const label = document.createElement('div');
            label.className = 'frame-label';
            label.textContent = `Frame ${i}:`;
            
            // Create frame box
            const frameBox = document.createElement('div');
            frameBox.className = 'frame-box';
            
            if (frames[i] !== null) {
                frameBox.textContent = frames[i];
                frameBox.classList.add('default-fill'); // Default for a filled frame
            } else {
                frameBox.textContent = 'Empty';
                frameBox.classList.add('empty');
            }

            // Apply highlight color based on the event
            if (i === highlight.frame) {
                if (highlight.event === 'HIT') {
                    frameBox.classList.add('hit'); // Green
                } else if (highlight.event.includes('FAULT')) {
                    frameBox.classList.add('fault'); // Red
                }
            }
            
            row.appendChild(label);
            row.appendChild(frameBox);
            container.appendChild(row);
        }

        this.area.appendChild(container);
    }
}