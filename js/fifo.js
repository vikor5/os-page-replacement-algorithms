/**
 * js/fifo.js
 * * Contains the core logic for the FIFO Page Replacement algorithm.
 * This class pre-computes all states of the simulation to allow
 * for easy step-by-step navigation (forward and backward).
 */

export class FIFOSimulator {
    /**
     * Initializes the simulator.
     * @param {string} pageString - Comma-separated string of page numbers.
     * @param {number} frameCount - The number of frames in physical memory.
     */
    constructor(pageString, frameCount) {
        // 1. Parse inputs
        this.pageReferences = this.parsePageString(pageString);
        this.frameCount = frameCount;

        // 2. Simulation state
        this.states = []; // Stores a snapshot of *every* step
        this.currentStep = -1; // Index into the this.states array
        
        // 3. Pre-compute all states
        this.computeAllStates();
    }

    /**
     * Parses the user-provided page string into an array of numbers.
     * @param {string} pageString
     * @returns {number[]} Array of page numbers.
     */
    parsePageString(pageString) {
        return pageString
            .split(',')
            .map(n => parseInt(n.trim()))
            .filter(n => !isNaN(n)); // Remove any invalid numbers
    }

    /**
     * Runs the entire FIFO algorithm and saves each step as a "state" object.
     * This is the core logic.
     */
    computeAllStates() {
        let frames = new Array(this.frameCount).fill(null); // Physical memory frames
        let frameQueue = []; // A simple queue to track which page is oldest
        let pageFaults = 0;
        let pageHits = 0;
        
        // Add the initial "empty" state
        this.addState(frames, -1, pageFaults, pageHits, "Simulation started. Ready.", null, null);

        // Loop through each page reference
        for (let i = 0; i < this.pageReferences.length; i++) {
            const page = this.pageReferences[i];
            let victim = null;
            let event = "HIT"; // Assume hit by default
            let highlightFrame = -1;

            if (frames.includes(page)) {
                // --- PAGE HIT ---
                pageHits++;
                highlightFrame = frames.indexOf(page);
                
            } else {
                // --- PAGE FAULT ---
                pageFaults++;
                event = "FAULT";
                
                // Check if there is an empty frame
                const emptyFrameIndex = frames.indexOf(null);
                
                if (emptyFrameIndex !== -1) {
                    // Empty frame available
                    frames[emptyFrameIndex] = page;
                    frameQueue.push(page); // Add to back of queue
                    highlightFrame = emptyFrameIndex;
                    event = "FAULT_EMPTY";

                } else {
                    // No empty frames, must replace (FIFO)
                    victim = frameQueue.shift(); // Get oldest page (from front of queue)
                    const victimIndex = frames.indexOf(victim);
                    
                    frames[victimIndex] = page; // Replace
                    frameQueue.push(page); // Add new page to back of queue
                    highlightFrame = victimIndex;
                    event = "FAULT_REPLACE";
                }
            }
            
            // Save a snapshot of this step
            this.addState(frames, i, pageFaults, pageHits, event, highlightFrame, victim, page);
        }
    }

    /**
     * Helper function to create and store a state object.
     * We deep-copy arrays to prevent mutation.
     */
    addState(frames, pageIndex, faults, hits, event, highlightFrame, victim, page) {
        // Create a user-friendly message
        let message = "";
        switch(event) {
            case "HIT":
                message = `Page ${page} found in frame ${highlightFrame} (Hit).`;
                break;
            case "FAULT_EMPTY":
                message = `Page ${page} loaded into empty frame ${highlightFrame} (Fault).`;
                break;
            case "FAULT_REPLACE":
                message = `Page ${victim} replaced by Page ${page} in frame ${highlightFrame} (Fault).`;
                break;
            default:
                message = "Simulation ready to begin.";
        }

        const state = {
            frames: [...frames], // Deep copy of frames array
            currentPageIndex: pageIndex,
            pageFaults: faults,
            pageHits: hits,
            totalSteps: this.pageReferences.length,
            message: message,
            highlight: {
                page: pageIndex,
                frame: highlightFrame,
                event: event // "HIT", "FAULT_EMPTY", "FAULT_REPLACE"
            }
        };
        this.states.push(state);
    }

    // --- Public API for Controls ---

    /**
     * Moves to the next step in the simulation.
     * @returns {object|null} The state object for the next step, or null if at the end.
     */
    stepForward() {
        if (this.currentStep < this.states.length - 1) {
            this.currentStep++;
            return this.states[this.currentStep];
        }
        return null; // At the end
    }

    /**
     * Moves to the previous step in the simulation.
     * @returns {object|null} The state object for the previous step, or null if at the beginning.
     */
    stepBackward() {
        if (this.currentStep > 0) {
            this.currentStep--;
            return this.states[this.currentStep];
        }
        return null; // At the beginning
    }

    /**
     * Resets the simulation to the very first state (step 0).
     * @returns {object} The initial state.
     */
    reset() {
        this.currentStep = 0;
        return this.states[0];
    }

    /**
     * @returns {object} The current state without changing steps.
     */
    getCurrentState() {
        if (this.currentStep === -1) {
            return this.reset();
        }
        return this.states[this.currentStep];
    }
}