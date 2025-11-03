/**
 * js/main.js
 * * This is the main controller script.
 * It connects the UI (HTML) to the Simulator (logic) and DOMVisualizer (drawing).
 */

// --- Import all three simulator modules ---
import { FIFOSimulator } from './fifo.js';
import { LRUSimulator } from './lru.js';
import { OptimalSimulator } from './optimal.js';
import { DOMVisualizer } from './visualizer.js'; 

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Get all DOM Elements ---
    const pageStringInput = document.getElementById('page-string');
    const frameCountInput = document.getElementById('frame-count');
    const speedSlider = document.getElementById('animation-speed');
    const speedValueDisplay = document.getElementById('speed-value-display');
    
    // --- ADD THE NEW SELECT ELEMENT ---
    const algorithmSelect = document.getElementById('algorithm-select');
    
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    // ... (rest of the buttons) ...
    const stepBackwardBtn = document.getElementById('step-backward-btn');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const stepForwardBtn = document.getElementById('step-forward-btn');

    const exportPngBtn = document.getElementById('export-png-btn');
    const exportTraceBtn = document.getElementById('export-trace-btn');
    
    const statStep = document.getElementById('stat-step');
    // ... (rest of the stats) ...
    const statFaults = document.getElementById('stat-faults');
    const statHits = document.getElementById('stat-hits');
    const statRatio = document.getElementById('stat-ratio');
    const messageText = document.getElementById('message-text');

    // --- 2. Initialize State ---
    let sim = null; // The simulator instance (will be one of the three)
    const viz = new DOMVisualizer('simulation-area', jumpToState);
    
    let isPlaying = false;
    let animationTimer = null;
    let animationSpeed = parseInt(speedSlider.value, 10);

    // --- 3. Define Core Functions ---

    /**
     * Starts a new simulation.
     * Reads inputs, creates a new simulator, and draws the initial state.
     * --- THIS FUNCTION IS MODIFIED ---
     */
    function startSimulation() {
        // Stop any ongoing animation
        stopAnimation();

        // Get all input values
        const pageString = pageStringInput.value;
        const frameCount = parseInt(frameCountInput.value, 10);
        const selectedAlgo = algorithmSelect.value; // Get the chosen algorithm
        
        if (!pageString || frameCount <= 0) {
            alert("Please enter a valid page string and frame count.");
            return;
        }

        // --- USE A SWITCH TO CREATE THE CORRECT SIMULATOR ---
        switch (selectedAlgo) {
            case 'fifo':
                sim = new FIFOSimulator(pageString, frameCount);
                break;
            case 'lru':
                sim = new LRUSimulator(pageString, frameCount);
                break;
            case 'opt':
                sim = new OptimalSimulator(pageString, frameCount);
                break;
            default:
                console.error("Invalid algorithm selected");
                return;
        }
        // --- END OF MODIFICATION ---

        // The rest of the function is the same
        const initialState = sim.reset();
        updateUI(initialState);
        
        // Enable controls
        setControlsEnabled(true);
    }

    // --- (All other functions - stepForward, stepBackward, resetSimulation, etc. ---
    // --- are COMPLETELY UNCHANGED. They work with any simulator ---
    // --- that has the .stepForward(), .reset(), etc. methods. ---

    /**
     * Performs a single "step forward" action.
     */
    function stepForward() {
        if (!sim) return;

        const nextState = sim.stepForward();
        if (nextState) {
            updateUI(nextState);
        } else {
            // Reached the end
            stopAnimation();
        }
    }

    /**
     * Performs a single "step backward" action.
     */
    function stepBackward() {
        if (!sim) return;
        stopAnimation(); // Always stop playback when stepping manually

        const prevState = sim.stepBackward();
        if (prevState) {
            updateUI(prevState);
        }
    }

    /**
     * Resets the current simulation to the beginning.
     */
    function resetSimulation() {
        if (!sim) return;
        stopAnimation();
        const initialState = sim.reset();
        updateUI(initialState);
    }

    /**
     * Jumps the simulation to a specific state.
     * This function is passed as a callback to the visualizer.
     * @param {number} stateIndex - The index of the state to jump to.
     */
    function jumpToState(stateIndex) {
        if (!sim) return; // Do nothing if simulation isn't started
        console.log("jump to state called");
        // 1. Stop the animation if it is playing
        stopAnimation();
        // 2. Check if the index is valid
        if (stateIndex >= 0 && stateIndex < sim.states.length) {
            // 3. Set the simulator's current step
            sim.currentStep = stateIndex;
            // 4. Update the UI to reflect the new state
            updateUI(sim.getCurrentState());
        }
    }

    /**
     * Toggles the play/pause state of the animation.
     */
    function togglePlayPause() {
        if (isPlaying) {
            stopAnimation();
        } else {
            startAnimation();
        }
    }

    /**
     * A helper function to trigger a file download in the browser.
     * @param {string} filename - The desired name of the file.
     * @param {string} href - The data URL or object URL for the file content.
     */
    function downloadFile(filename, href) {
        const link = document.createElement('a');
        link.href = href;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * Exports a .txt file of the entire execution trace.
     */
    function exportExecutionTrace() {
        if (!sim) return;

        // Get the final stats from the last state
        const lastState = sim.states[sim.states.length - 1];
        const totalRequests = lastState.pageFaults + lastState.pageHits;
        const hitRatio = (totalRequests === 0) ? 0 : (lastState.pageHits / totalRequests) * 100;

        // Build the trace header
        let traceContent = "--- Page Replacement Execution Trace ---\n\n";
        traceContent += `Algorithm: ${algorithmSelect.value.toUpperCase()}\n`;
        traceContent += `Page String: ${pageStringInput.value}\n`;
        traceContent += `Frame Count: ${frameCountInput.value}\n\n`;
        traceContent += "--- Summary --- \n";
        traceContent += `Total Page Faults: ${lastState.pageFaults}\n`;
        traceContent += `Total Page Hits:   ${lastState.pageHits}\n`;
        traceContent += `Hit Ratio:         ${hitRatio.toFixed(1)}%\n\n`;
        traceContent += "--- Step-by-Step Log --- \n";

        // Add each step's message
        // We skip state[0] as it's the "ready" message
        for (let i = 1; i < sim.states.length; i++) {
            const state = sim.states[i];
            const page = sim.pageReferences[i - 1];
            traceContent += `Step ${i} (Page ${page}): ${state.message}\n`;
        }

        // Create a Blob and download
        const blob = new Blob([traceContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        downloadFile('execution-trace.txt', url);
        URL.revokeObjectURL(url); // Clean up the object URL
    }

    /**
     * Exports a .png screenshot of the visualization area using html2canvas.
     */
    function exportScreenshot() {
        // We capture the whole right panel, including stats and visualization
        const captureArea = document.querySelector('.right-panel');
        
        // Use html2canvas
        html2canvas(captureArea).then(canvas => {
            // Convert canvas to a data URL and trigger download
            const dataUrl = canvas.toDataURL('image/png');
            downloadFile('simulation-snapshot.png', dataUrl);
        }).catch(err => {
            console.error("Error capturing screenshot:", err);
            alert("Sorry, could not capture screenshot.");
        });
    }

    /**
    * Starts the animation interval.
    */
    function startAnimation() {
        if (isPlaying || !sim) return;
        isPlaying = true;
        playPauseBtn.textContent = "Pause";
        
        // Do one step immediately, then set interval
        stepForward();
        animationTimer = setInterval(stepForward, animationSpeed);
    }

    /**
     * Stops the animation interval.
     */
    function stopAnimation() {
        if (!isPlaying) return;
        isPlaying = false;
        playPauseBtn.textContent = "Play";
        clearInterval(animationTimer);
        animationTimer = null;
    }

    /**
     * Main UI update function.
     * Takes a state object and updates the DOM and all statistics.
     * @param {object} state - The state object from the simulator.
     */
    function updateUI(state) {
        if (!state || !sim) return;
        
        // 1. Redraw the visualization area
        viz.draw(state, sim.pageReferences);

        // 2. Update statistics
        const currentStepIndex = state.currentPageIndex + 1; // 0-based to 1-based
        const totalSteps = state.totalSteps;
        const totalRequests = state.pageFaults + state.pageHits;
        const hitRatio = (totalRequests === 0) ? 0 : (state.pageHits / totalRequests) * 100;

        statStep.textContent = `${currentStepIndex} / ${totalSteps}`;
        statFaults.textContent = state.pageFaults;
        statHits.textContent = state.pageHits;
        statRatio.textContent = `${hitRatio.toFixed(1)}%`;
        messageText.textContent = state.message;

        // 3. Update button enabled/disabled states
        stepBackwardBtn.disabled = (currentStepIndex <= 0);
        stepForwardBtn.disabled = (currentStepIndex >= totalSteps);
        playPauseBtn.disabled = (currentStepIndex >= totalSteps);
    }

    /**
     * Toggles the disabled state of the animation controls.
     * @param {boolean} enabled - Whether to enable or disable the controls.
     */
    function setControlsEnabled(enabled) {
        resetBtn.disabled = !enabled;
        stepBackwardBtn.disabled = !enabled;
        playPauseBtn.disabled = !enabled;
        stepForwardBtn.disabled = !enabled;
        
        exportPngBtn.disabled = !enabled;
        exportTraceBtn.disabled = !enabled;

        // On enable, immediately set backward to disabled (since we're at step 0)
        if (enabled) {
            stepBackwardBtn.disabled = true;
        }
    }

    // --- 4. Attach Event Listeners ---
    startBtn.addEventListener('click', startSimulation);
    resetBtn.addEventListener('click', resetSimulation);
    stepForwardBtn.addEventListener('click', () => {
        stopAnimation(); // Stop playback
        stepForward();
    });
    stepBackwardBtn.addEventListener('click', stepBackward);
    playPauseBtn.addEventListener('click', togglePlayPause);
    
    speedSlider.addEventListener('input', (e) => {
        animationSpeed = parseInt(e.target.value, 10);

        speedValueDisplay.textContent = e.target.value;

        // If already playing, clear and restart the interval with the new speed
        if (isPlaying) {
            clearInterval(animationTimer);
            animationTimer = setInterval(stepForward, animationSpeed);
        }
    });

    exportPngBtn.addEventListener('click', exportScreenshot);
    exportTraceBtn.addEventListener('click', exportExecutionTrace);
});