/**
 * js/main.js
 * * This is the main controller script.
 * It connects the UI (HTML) to the FIFOSimulator (logic) and DOMVisualizer (drawing).
 * It handles all user input and event listeners.
 */

// Import the modules
import { FIFOSimulator } from './fifo.js';
// *** CHANGED: Import DOMVisualizer instead of Visualizer ***
import { DOMVisualizer } from './visualizer.js'; 

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Get all DOM Elements ---
    const pageStringInput = document.getElementById('page-string');
    const frameCountInput = document.getElementById('frame-count');
    const speedSlider = document.getElementById('animation-speed');
    
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const stepBackwardBtn = document.getElementById('step-backward-btn');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const stepForwardBtn = document.getElementById('step-forward-btn');
    
    const statStep = document.getElementById('stat-step');
    const statFaults = document.getElementById('stat-faults');
    const statHits = document.getElementById('stat-hits');
    const statRatio = document.getElementById('stat-ratio');
    const messageText = document.getElementById('message-text');

    // --- 2. Initialize State ---
    let sim = null; // The simulator instance
    
    // *** CHANGED: Instantiate DOMVisualizer with the new ID ***
    const viz = new DOMVisualizer('simulation-area'); // The visualizer instance
    
    let isPlaying = false;
    let animationTimer = null;
    let animationSpeed = parseInt(speedSlider.value, 10);

    // --- 3. Define Core Functions ---

    /**
     * Starts a new simulation.
     * Reads inputs, creates a new simulator, and draws the initial state.
     */
    function startSimulation() {
        // Stop any ongoing animation
        stopAnimation();

        // Create new simulation
        const pageString = pageStringInput.value;
        const frameCount = parseInt(frameCountInput.value, 10);
        
        if (!pageString || frameCount <= 0) {
            alert("Please enter a valid page string and frame count.");
            return;
        }

        sim = new FIFOSimulator(pageString, frameCount);
        
        // Draw the very first state (initial)
        const initialState = sim.reset();
        updateUI(initialState);
        
        // Enable controls
        setControlsEnabled(true);
    }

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
        // If already playing, clear and restart the interval with the new speed
        if (isPlaying) {
            clearInterval(animationTimer);
            animationTimer = setInterval(stepForward, animationSpeed);
        }
    });
});