/**
 * js/lru.js
 * * Contains the core logic for the LRU Page Replacement algorithm.
 * * Tracks usage: front of usageStack = LRU, end = MRU.
 */

export class LRUSimulator {
    // --- Constructor, Parsing, and State Management (Same as FIFO) ---
    constructor(pageString, frameCount) {
        this.pageReferences = this.parsePageString(pageString);
        this.frameCount = frameCount;
        this.states = [];
        this.currentStep = -1;
        this.computeAllStates();
    }

    parsePageString(pageString) {
        return pageString
            .split(',')
            .map(n => parseInt(n.trim()))
            .filter(n => !isNaN(n));
    }

    addState(frames, pageIndex, faults, hits, event, highlightFrame, victim, page) {
        let message = "";
        switch(event) {
            case "HIT":
                message = `Page ${page} found in frame ${highlightFrame} (Hit).`;
                break;
            case "FAULT_EMPTY":
                message = `Page ${page} loaded into empty frame ${highlightFrame} (Fault).`;
                break;
            case "FAULT_REPLACE":
                message = `LRU Page ${victim} replaced by Page ${page} in frame ${highlightFrame} (Fault).`;
                break;
            default:
                message = "Simulation ready to begin.";
        }

        const state = {
            frames: [...frames],
            currentPageIndex: pageIndex,
            pageFaults: faults,
            pageHits: hits,
            totalSteps: this.pageReferences.length,
            message: message,
            highlight: {
                page: pageIndex,
                frame: highlightFrame,
                event: event
            }
        };
        this.states.push(state);
    }

    // --- Core LRU Algorithm Logic ---
    computeAllStates() {
        let frames = new Array(this.frameCount).fill(null);
        let usageStack = []; // Tracks usage. [0] = LRU, [end] = MRU
        let pageFaults = 0;
        let pageHits = 0;
        
        this.addState(frames, -1, pageFaults, pageHits, "Simulation started. Ready.", null, null);

        for (let i = 0; i < this.pageReferences.length; i++) {
            const page = this.pageReferences[i];
            let victim = null;
            let event = "HIT";
            let highlightFrame = -1;

            if (frames.includes(page)) {
                // --- PAGE HIT ---
                pageHits++;
                highlightFrame = frames.indexOf(page);
                
                // Update usage: remove from current position and add to end (MRU)
                usageStack.splice(usageStack.indexOf(page), 1);
                usageStack.push(page);

            } else {
                // --- PAGE FAULT ---
                pageFaults++;
                
                const emptyFrameIndex = frames.indexOf(null);
                
                if (emptyFrameIndex !== -1) {
                    // Empty frame available
                    frames[emptyFrameIndex] = page;
                    usageStack.push(page); // Add to end (MRU)
                    highlightFrame = emptyFrameIndex;
                    event = "FAULT_EMPTY";

                } else {
                    // No empty frames, must replace (LRU)
                    // Victim is the *least* recently used (front of stack)
                    victim = usageStack.shift(); 
                    const victimIndex = frames.indexOf(victim);
                    
                    frames[victimIndex] = page; // Replace
                    usageStack.push(page); // Add new page to end (MRU)
                    highlightFrame = victimIndex;
                    event = "FAULT_REPLACE";
                }
            }
            
            this.addState(frames, i, pageFaults, pageHits, event, highlightFrame, victim, page);
        }
    }

    // --- Public API (Same as FIFO) ---
    stepForward() {
        if (this.currentStep < this.states.length - 1) {
            this.currentStep++;
            return this.states[this.currentStep];
        }
        return null;
    }

    stepBackward() {
        if (this.currentStep > 0) {
            this.currentStep--;
            return this.states[this.currentStep];
        }
        return null;
    }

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