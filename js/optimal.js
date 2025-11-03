/**
 * js/optimal.js
 * * Contains the core logic for the Optimal (OPT) Page Replacement algorithm.
 * * Looks into the "future" to decide which page to replace.
 */

export class OptimalSimulator {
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
                message = `Optimal Page ${victim} replaced by Page ${page} in frame ${highlightFrame} (Fault).`;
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

    // --- Core Optimal Algorithm Logic ---
    computeAllStates() {
        let frames = new Array(this.frameCount).fill(null);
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
                
            } else {
                // --- PAGE FAULT ---
                pageFaults++;
                
                const emptyFrameIndex = frames.indexOf(null);
                
                if (emptyFrameIndex !== -1) {
                    // Empty frame available
                    frames[emptyFrameIndex] = page;
                    highlightFrame = emptyFrameIndex;
                    event = "FAULT_EMPTY";

                } else {
                    // No empty frames, must replace (Optimal)
                    victim = this.findOptimalVictim(frames, i);
                    const victimIndex = frames.indexOf(victim);
                    
                    frames[victimIndex] = page; // Replace
                    highlightFrame = victimIndex;
                    event = "FAULT_REPLACE";
                }
            }
            
            this.addState(frames, i, pageFaults, pageHits, event, highlightFrame, victim, page);
        }
    }

    /**
     * Helper function to find the optimal page to replace.
     * @param {number[]} currentFrames - The pages currently in memory.
     * @param {number} currentIndex - The current index in the page reference string.
     * @returns {number} The page number to replace (the victim).
     */
    findOptimalVictim(currentFrames, currentIndex) {
        let victim = -1;
        let maxDistance = -1;
        const futureReferences = this.pageReferences.slice(currentIndex + 1);

        for (const framePage of currentFrames) {
            const futureIndex = futureReferences.indexOf(framePage);

            if (futureIndex === -1) {
                // This page is never used again, it's the perfect victim
                return framePage;
            }

            if (futureIndex > maxDistance) {
                // This page is used furthest in the future
                maxDistance = futureIndex;
                victim = framePage;
            }
        }
        
        return victim;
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