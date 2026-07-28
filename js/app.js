/* ==========================================================================
   MAIN APPLICATION BOOTSTRAPPER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('simCanvas');
    const wrapper = document.getElementById('canvasWrapper');

    // Initialize Renderer & UI Controller
    const renderer = new SimRenderer(canvas, wrapper);
    const ui = new UIController(physics, renderer);

    let lastTime = performance.now();

    // Main 60 FPS Game / Simulation Loop
    function loop(currentTime) {
        const dt = Math.min(0.05, (currentTime - lastTime) / 1000); // Delta time in seconds
        lastTime = currentTime;

        ui.updateLoop(dt);

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
});
