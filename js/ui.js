/* ==========================================================================
   USER INTERFACE CONTROLLER & EVENT HANDLERS
   ========================================================================== */

class UIController {
    constructor(physics, renderer) {
        this.physics = physics;
        this.renderer = renderer;

        this.selectedPreset = PROJECTILE_PRESETS[0];
        this.simSpeed = 1.0;
        this.isRunning = false;
        this.isPaused = false;
        this.animationFrameId = null;

        // Challenge Mode State
        this.challenge = {
            active: false,
            level: 1,
            attempts: 0,
            score: 0,
            currentGoal: ''
        };

        this.energyChart = null;
        this.heightTimeChart = null;

        this.initDOM();
        this.bindEvents();
        this.populateObjectSelector();
        this.initCharts();
        this.updateParamsFromUI();
    }

    initDOM() {
        // Mode buttons
        this.modeBtns = document.querySelectorAll('.mode-btn');

        // Tab buttons & pages
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabPages = document.querySelectorAll('.tab-page');

        // Object selector container
        this.objectGrid = document.getElementById('objectSelector');

        // Sliders & Number Inputs
        this.speedSlider = document.getElementById('speedSlider');
        this.speedInput = document.getElementById('speedInput');
        this.angleSlider = document.getElementById('angleSlider');
        this.angleInput = document.getElementById('angleInput');
        this.heightSlider = document.getElementById('heightSlider');
        this.heightInput = document.getElementById('heightInput');
        this.massInput = document.getElementById('massInput');
        this.diameterInput = document.getElementById('diameterInput');

        // Environment Inputs
        this.gravitySlider = document.getElementById('gravitySlider');
        this.gravityInput = document.getElementById('gravityInput');
        this.airResistanceToggle = document.getElementById('airResistanceToggle');
        this.quickAirToggle = document.getElementById('quickAirToggle');
        this.dragCoeffSlider = document.getElementById('dragCoeffSlider');
        this.dragCoeffInput = document.getElementById('dragCoeffInput');
        this.airDensitySlider = document.getElementById('airDensitySlider');
        this.airDensityInput = document.getElementById('airDensityInput');
        this.windSlider = document.getElementById('windSlider');
        this.windInput = document.getElementById('windInput');

        // Checkboxes Visores
        this.showTotalVelVector = document.getElementById('showTotalVelVector');
        this.showVelComponents = document.getElementById('showVelComponents');
        this.showForceVectors = document.getElementById('showForceVectors');
        this.showAccelVector = document.getElementById('showAccelVector');
        this.showIdealTrajectory = document.getElementById('showIdealTrajectory');
        this.showTimeDots = document.getElementById('showTimeDots');
        this.enableTapeMeasure = document.getElementById('enableTapeMeasure');
        this.enableProbeTool = document.getElementById('enableProbeTool');

        // Action Playback Buttons
        this.fireBtn = document.getElementById('fireBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.stepBtn = document.getElementById('stepBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.speedBtns = document.querySelectorAll('.speed-btn');

        // Zoom Buttons
        this.zoomInBtn = document.getElementById('zoomInBtn');
        this.zoomOutBtn = document.getElementById('zoomOutBtn');
        this.zoomResetBtn = document.getElementById('zoomResetBtn');

        // HUD Elements
        this.hudTime = document.getElementById('hudTime');
        this.hudTimeTheory = document.getElementById('hudTimeTheory');
        this.hudRange = document.getElementById('hudRange');
        this.hudRangeTheory = document.getElementById('hudRangeTheory');
        this.hudMaxHeight = document.getElementById('hudMaxHeight');
        this.hudMaxHeightTheory = document.getElementById('hudMaxHeightTheory');
        this.hudSpeed = document.getElementById('hudSpeed');
        this.hudEnergy = document.getElementById('hudEnergy');

        // Probe Card Overlay
        this.probeCard = document.getElementById('probeCard');
        this.closeProbeBtn = document.getElementById('closeProbeBtn');

        // Modals & Banners
        this.themeToggleBtn = document.getElementById('themeToggleBtn');
        this.soundToggleBtn = document.getElementById('soundToggleBtn');
        this.guideModalBtn = document.getElementById('guideModalBtn');
        this.guideModal = document.getElementById('guideModal');
        this.closeGuideModalBtn = document.getElementById('closeGuideModalBtn');
        this.helpModalBtn = document.getElementById('helpModalBtn');
        this.helpModal = document.getElementById('helpModal');
        this.closeHelpModalBtn = document.getElementById('closeHelpModalBtn');
        this.challengeModal = document.getElementById('challengeModal');
        this.closeChallengeModalBtn = document.getElementById('closeChallengeModalBtn');
        this.targetHitPopup = document.getElementById('targetHitPopup');

        // Challenge HUD & Victory Elements
        this.challengeHudBanner = document.getElementById('challengeHudBanner');
        this.chHudLevelTag = document.getElementById('chHudLevelTag');
        this.chHudTitle = document.getElementById('chHudTitle');
        this.chHudGoal = document.getElementById('chHudGoal');
        this.chHudAttempts = document.getElementById('chHudAttempts');
        this.chHudScore = document.getElementById('chHudScore');
        this.exitChallengeBtn = document.getElementById('exitChallengeBtn');

        this.challengeVictoryModal = document.getElementById('challengeVictoryModal');
        this.victoryIcon = document.getElementById('victoryIcon');
        this.victoryTitle = document.getElementById('victoryTitle');
        this.victoryStars = document.getElementById('victoryStars');
        this.victoryFeedbackMsg = document.getElementById('victoryFeedbackMsg');
        this.vStatDist = document.getElementById('vStatDist');
        this.vStatAttempts = document.getElementById('vStatAttempts');
        this.vStatScore = document.getElementById('vStatScore');
        this.retryLevelBtn = document.getElementById('retryLevelBtn');
        this.nextLevelBtn = document.getElementById('nextLevelBtn');
    }

    populateObjectSelector() {
        this.objectGrid.innerHTML = '';
        PROJECTILE_PRESETS.forEach(preset => {
            const item = document.createElement('div');
            item.className = `object-item ${preset.id === this.selectedPreset.id ? 'active' : ''}`;
            item.dataset.id = preset.id;
            item.innerHTML = `
                <div class="object-icon" style="color: ${preset.color}"><i class="${preset.icon}"></i></div>
                <div class="object-name">${preset.name}</div>
            `;
            item.addEventListener('click', () => this.selectObject(preset));
            this.objectGrid.appendChild(item);
        });
    }

    selectObject(preset) {
        this.selectedPreset = preset;
        document.querySelectorAll('.object-item').forEach(el => {
            el.classList.toggle('active', el.dataset.id === preset.id);
        });

        if (preset.id !== 'custom') {
            this.massInput.value = preset.mass;
            this.diameterInput.value = preset.diameter;
            this.dragCoeffSlider.value = preset.dragCoeff;
            this.dragCoeffInput.value = preset.dragCoeff;
        }

        audioEngine.playClick();
        this.updateParamsFromUI();
    }

    bindEvents() {
        // Sync Range Sliders with Number Inputs
        const syncInputs = (slider, input) => {
            slider.addEventListener('input', () => {
                input.value = slider.value;
                this.updateParamsFromUI();
            });
            input.addEventListener('change', () => {
                slider.value = input.value;
                this.updateParamsFromUI();
            });
        };

        syncInputs(this.speedSlider, this.speedInput);
        syncInputs(this.angleSlider, this.angleInput);
        syncInputs(this.heightSlider, this.heightInput);
        syncInputs(this.gravitySlider, this.gravityInput);
        syncInputs(this.dragCoeffSlider, this.dragCoeffInput);
        syncInputs(this.airDensitySlider, this.airDensityInput);
        syncInputs(this.windSlider, this.windInput);

        this.massInput.addEventListener('change', () => this.updateParamsFromUI());
        this.diameterInput.addEventListener('change', () => this.updateParamsFromUI());

        // Synchronize Air Resistance Toggles robustly
        const handleAirToggle = (checked) => {
            if (this.airResistanceToggle) this.airResistanceToggle.checked = checked;
            if (this.quickAirToggle) this.quickAirToggle.checked = checked;
            this.updateParamsFromUI();
        };

        if (this.airResistanceToggle) {
            this.airResistanceToggle.addEventListener('change', (e) => handleAirToggle(e.target.checked));
        }
        if (this.quickAirToggle) {
            this.quickAirToggle.addEventListener('change', (e) => handleAirToggle(e.target.checked));
        }

        // Quick Angle Presets
        document.querySelectorAll('.angle-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const angle = btn.dataset.angle;
                this.angleSlider.value = angle;
                this.angleInput.value = angle;
                audioEngine.playClick();
                this.updateParamsFromUI();
            });
        });

        // Gravity Presets
        document.querySelectorAll('[data-g]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-g]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const g = btn.dataset.g;
                this.gravitySlider.value = g;
                this.gravityInput.value = g;
                audioEngine.playClick();
                this.updateParamsFromUI();
            });
        });

        // Air Density Presets
        document.querySelectorAll('[data-rho]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-rho]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const rho = btn.dataset.rho;
                this.airDensitySlider.value = rho;
                this.airDensityInput.value = rho;
                audioEngine.playClick();
                this.updateParamsFromUI();
            });
        });

        // Visores Checkboxes
        this.showTotalVelVector.addEventListener('change', (e) => this.renderer.showTotalVel = e.target.checked);
        this.showVelComponents.addEventListener('change', (e) => this.renderer.showVelComp = e.target.checked);
        this.showForceVectors.addEventListener('change', (e) => this.renderer.showForces = e.target.checked);
        this.showAccelVector.addEventListener('change', (e) => this.renderer.showAccel = e.target.checked);
        this.showIdealTrajectory.addEventListener('change', (e) => this.renderer.showIdeal = e.target.checked);
        this.showTimeDots.addEventListener('change', (e) => this.renderer.showTimeDots = e.target.checked);
        this.enableTapeMeasure.addEventListener('change', (e) => this.renderer.tape.active = e.target.checked);
        this.enableProbeTool.addEventListener('change', (e) => {
            this.renderer.probe.active = e.target.checked;
            this.probeCard.classList.toggle('hidden', !e.target.checked);
        });

        // Playback Control Buttons
        this.fireBtn.addEventListener('click', () => this.fireLauncher());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.stepBtn.addEventListener('click', () => this.stepSim());
        this.clearBtn.addEventListener('click', () => this.clearHistory());
        this.resetBtn.addEventListener('click', () => this.resetSimulation());

        // Experiment Runner Buttons
        document.querySelectorAll('.exp-run-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const expId = parseInt(btn.dataset.exp);
                this.runGuidedExperiment(expId);
                audioEngine.playClick();
            });
        });

        // Quiz Option Buttons
        document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.evaluateQuizAnswer(btn);
            });
        });

        // Speed buttons
        this.speedBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.speedBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.simSpeed = parseFloat(btn.dataset.speed);
                audioEngine.playClick();
            });
        });

        // Zoom controls
        this.zoomInBtn.addEventListener('click', () => { this.renderer.scale *= 1.25; });
        this.zoomOutBtn.addEventListener('click', () => { this.renderer.scale *= 0.8; });
        this.zoomResetBtn.addEventListener('click', () => { this.renderer.scale = 18; this.renderer.offsetX = 80; });

        // Tab Switching
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.tabBtns.forEach(b => b.classList.remove('active'));
                this.tabPages.forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
                audioEngine.playClick();
            });
        });

        // Mode Switching with Specialized Presets
        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                this.setAppMode(mode);
                audioEngine.playClick();
            });
        });

        // Challenge Level Buttons
        document.querySelectorAll('.start-level-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = parseInt(btn.dataset.level);
                this.startChallengeLevel(level);
                this.challengeModal.classList.add('hidden');
                audioEngine.playClick();
            });
        });

        // Modal Controls
        this.guideModalBtn.addEventListener('click', () => this.guideModal.classList.remove('hidden'));
        this.closeGuideModalBtn.addEventListener('click', () => this.guideModal.classList.add('hidden'));
        this.helpModalBtn.addEventListener('click', () => this.helpModal.classList.remove('hidden'));
        this.closeHelpModalBtn.addEventListener('click', () => this.helpModal.classList.add('hidden'));
        this.closeChallengeModalBtn.addEventListener('click', () => this.challengeModal.classList.add('hidden'));
        this.exitChallengeBtn.addEventListener('click', () => this.exitChallengeMode());

        this.retryLevelBtn.addEventListener('click', () => {
            this.challengeVictoryModal.classList.add('hidden');
            this.resetSimulation();
        });

        this.nextLevelBtn.addEventListener('click', () => {
            this.challengeVictoryModal.classList.add('hidden');
            const nextLvl = (this.challenge.level % 3) + 1;
            this.startChallengeLevel(nextLvl);
        });

        this.closeProbeBtn.addEventListener('click', () => {
            this.enableProbeTool.checked = false;
            this.renderer.probe.active = false;
            this.probeCard.classList.add('hidden');
        });

        // Theme & Sound Toggle
        this.themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            document.body.classList.toggle('dark-theme');
            const isLight = document.body.classList.contains('light-theme');
            this.themeToggleBtn.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        });

        this.soundToggleBtn.addEventListener('click', () => {
            audioEngine.enabled = !audioEngine.enabled;
            this.soundToggleBtn.classList.toggle('active', audioEngine.enabled);
        });

        // Mobile Drawer Panel Toggle
        const mobilePanelToggle = document.getElementById('mobilePanelToggle');
        const controlPanel = document.getElementById('controlPanel');
        const mobileToggleChevron = document.getElementById('mobileToggleChevron');

        if (mobilePanelToggle && controlPanel) {
            mobilePanelToggle.addEventListener('click', () => {
                controlPanel.classList.toggle('collapsed');
                const isCollapsed = controlPanel.classList.contains('collapsed');
                if (mobileToggleChevron) {
                    mobileToggleChevron.className = isCollapsed ? 'fa-solid fa-chevron-down' : 'fa-solid fa-chevron-up';
                }
            });
        }

        // Canvas Touch & Mouse Drag Events
        this.bindCanvasMouseEvents();
    }

    bindCanvasMouseEvents() {
        const canvas = this.renderer.canvas;

        const getCoords = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                sx: clientX - rect.left,
                sy: clientY - rect.top
            };
        };

        const handleStart = (e) => {
            const { sx, sy } = getCoords(e);
            const world = this.renderer.screenToWorld(sx, sy);

            // Check if clicking Tape Handles
            if (this.renderer.tape.active) {
                const p1Pos = this.renderer.worldToScreen(this.renderer.tape.p1.x, this.renderer.tape.p1.y);
                const p2Pos = this.renderer.worldToScreen(this.renderer.tape.p2.x, this.renderer.tape.p2.y);

                if (Math.hypot(sx - p1Pos.sx, sy - p1Pos.sy) < 25) {
                    this.renderer.tape.dragging = 'p1';
                    return;
                }
                if (Math.hypot(sx - p2Pos.sx, sy - p2Pos.sy) < 25) {
                    this.renderer.tape.dragging = 'p2';
                    return;
                }
            }

            // Check Target Drag
            if (this.renderer.target.active) {
                const targetPos = this.renderer.worldToScreen(this.renderer.target.x, this.renderer.target.y);
                if (Math.hypot(sx - targetPos.sx, sy - targetPos.sy) < 35) {
                    this.renderer.target.dragging = true;
                    return;
                }
            }

            // Probe Drag
            if (this.renderer.probe.active) {
                const probePos = this.renderer.worldToScreen(this.renderer.probe.x, this.renderer.probe.y);
                if (Math.hypot(sx - probePos.sx, sy - probePos.sy) < 35) {
                    this.renderer.probe.dragging = true;
                    return;
                }
            }

            // Default Camera Pan
            this.renderer.isPanning = true;
            this.renderer.panStartX = sx - this.renderer.offsetX;
            this.renderer.panStartY = sy - this.renderer.offsetY;
        };

        const handleMove = (e) => {
            if (!this.renderer.tape.dragging && !this.renderer.target.dragging && !this.renderer.probe.dragging && !this.renderer.isPanning) return;
            if (e.cancelable) e.preventDefault();

            const { sx, sy } = getCoords(e);
            const world = this.renderer.screenToWorld(sx, sy);

            if (this.renderer.tape.dragging === 'p1') {
                this.renderer.tape.p1 = { x: Math.max(0, world.wx), y: Math.max(0, world.wy) };
            } else if (this.renderer.tape.dragging === 'p2') {
                this.renderer.tape.p2 = { x: Math.max(0, world.wx), y: Math.max(0, world.wy) };
            } else if (this.renderer.target.dragging) {
                this.renderer.target.x = Math.max(5, world.wx);
            } else if (this.renderer.probe.dragging) {
                this.renderer.probe.x = Math.max(0, world.wx);
                this.renderer.probe.y = Math.max(0, world.wy);
                this.updateProbeCard();
            } else if (this.renderer.isPanning) {
                this.renderer.offsetX = sx - this.renderer.panStartX;
                this.renderer.offsetY = sy - this.renderer.panStartY;
            }
        };

        const handleEnd = () => {
            this.renderer.tape.dragging = null;
            this.renderer.target.dragging = false;
            this.renderer.probe.dragging = false;
            this.renderer.isPanning = false;
        };

        canvas.addEventListener('mousedown', handleStart);
        canvas.addEventListener('mousemove', handleMove);
        canvas.addEventListener('mouseup', handleEnd);

        canvas.addEventListener('touchstart', handleStart, { passive: false });
        canvas.addEventListener('touchmove', handleMove, { passive: false });
        canvas.addEventListener('touchend', handleEnd);

        // Wheel Zooming
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
            this.renderer.scale *= zoomFactor;
            this.renderer.scale = Math.min(100, Math.max(2, this.renderer.scale));
        });
    }

    updateParamsFromUI() {
        const isAirEnabled = (this.quickAirToggle && this.quickAirToggle.checked) || (this.airResistanceToggle && this.airResistanceToggle.checked);

        const params = {
            v0: parseFloat(this.speedInput.value),
            angleDeg: parseFloat(this.angleInput.value),
            y0: parseFloat(this.heightInput.value),
            mass: parseFloat(this.massInput.value),
            diameter: parseFloat(this.diameterInput.value),
            dragCoeff: parseFloat(this.dragCoeffInput.value),
            gravity: parseFloat(this.gravityInput.value),
            airDensity: isAirEnabled ? parseFloat(this.airDensityInput.value) : 0,
            enableDrag: isAirEnabled,
            windX: parseFloat(this.windInput.value)
        };

        if (!this.isRunning) {
            this.physics.configure(params);
            this.updateHUD();
            this.updateMathStepCalculations(params);
        }
    }

    updateMathStepCalculations(params) {
        const v0 = params.v0;
        const angleRad = (params.angleDeg * Math.PI) / 180;
        const v0x = v0 * Math.cos(angleRad);
        const v0y = v0 * Math.sin(angleRad);
        const g = params.gravity > 0 ? params.gravity : 0.0001;
        const y0 = params.y0;

        const tApex = v0y / g;
        const yMax = Math.max(0, y0 + (v0y * v0y) / (2 * g));

        const disc = v0y * v0y + 2 * g * y0;
        const tFlight = disc >= 0 ? (v0y + Math.sqrt(disc)) / g : 0;
        const R = v0x * tFlight;

        document.getElementById('mathStep1').innerHTML = `$$v_{0x} = ${v0} \\cdot \\cos(${params.angleDeg}^\\circ) = ${v0x.toFixed(2)} \\text{ m/s}$$<br>$$v_{0y} = ${v0} \\cdot \\sin(${params.angleDeg}^\\circ) = ${v0y.toFixed(2)} \\text{ m/s}$$`;
        document.getElementById('mathStep2').innerHTML = `$$t_{cima} = \\frac{v_{0y}}{g} = \\frac{${v0y.toFixed(2)}}{${g.toFixed(2)}} = ${tApex.toFixed(2)} \\text{ s}$$`;
        document.getElementById('mathStep3').innerHTML = `$$y_{max} = y_0 + \\frac{v_{0y}^2}{2g} = ${y0} + \\frac{${v0y.toFixed(2)}^2}{2(${g.toFixed(2)})} = ${yMax.toFixed(2)} \\text{ m}$$`;
        document.getElementById('mathStep4').innerHTML = `$$t_{vuelo} = \\frac{${v0y.toFixed(2)} + \\sqrt{${v0y.toFixed(2)}^2 + 2(${g.toFixed(2)})(${y0})}}{${g.toFixed(2)}} = ${tFlight.toFixed(2)} \\text{ s}$$`;
        document.getElementById('mathStep5').innerHTML = `$$R = v_{0x} \\cdot t_{vuelo} = ${v0x.toFixed(2)} \\cdot ${tFlight.toFixed(2)} = ${R.toFixed(2)} \\text{ m}$$`;

        document.getElementById('tValRange').textContent = `${R.toFixed(2)} m`;
        document.getElementById('tValMaxH').textContent = `${yMax.toFixed(2)} m`;
        document.getElementById('tValTime').textContent = `${tFlight.toFixed(2)} s`;

        if (window.MathJax && MathJax.typesetPromise) {
            MathJax.typesetPromise();
        }
    }

    setAirResistanceToggle(checked) {
        if (this.airResistanceToggle) this.airResistanceToggle.checked = checked;
        if (this.quickAirToggle) this.quickAirToggle.checked = checked;
    }

    runGuidedExperiment(expId) {
        if (expId === 1) {
            // Exp 1: Angle 45 deg optimal
            this.speedSlider.value = 25; this.speedInput.value = 25;
            this.angleSlider.value = 45; this.angleInput.value = 45;
            this.heightSlider.value = 0; this.heightInput.value = 0;
            this.setAirResistanceToggle(false);
            alert("🧪 EXPERIMENTO 1 CREADO:\n\nLanzamiento a 45° en el VACÍO. Haz clic en LANZAR, luego cambia el ángulo a 30° o 60° y vuelve a lanzar. ¡Verás que 45° genera el alcance máximo en el vacío!");
        } else if (expId === 2) {
            // Exp 2: Galileo mass independence in vacuum
            this.speedSlider.value = 20; this.speedInput.value = 20;
            this.angleSlider.value = 45; this.angleInput.value = 45;
            this.setAirResistanceToggle(false);
            this.selectObject(PROJECTILE_PRESETS[1]); // Baseball
            alert("🧪 EXPERIMENTO 2 CREADO (CAÑÓN DE GALILEO):\n\nLanzamos una pelota liviana de béisbol (0.145kg) en el VACÍO. Después, cambia el objeto a un AUTOMÓVIL (1400kg) y lanza nuevamente. ¡Ambos recorrerán exactamente el mismo camino!");
        } else if (expId === 3) {
            // Exp 3: Air drag deformation
            this.speedSlider.value = 35; this.speedInput.value = 35;
            this.angleSlider.value = 45; this.angleInput.value = 45;
            this.setAirResistanceToggle(true);
            this.airDensitySlider.value = 1.225; this.airDensityInput.value = 1.225;
            this.showIdealTrajectory.checked = true;
            this.renderer.showIdeal = true;
            alert("🧪 EXPERIMENTO 3 CREADO:\n\nLanzamiento a alta velocidad CON RESISTENCIA DEL AIRE. Observa la línea punteada (trayectoria ideal) vs la línea sólida (real). El aire frena el proyectil y cae casi en vertical al final.");
        } else if (expId === 4) {
            // Exp 4: Launch from height
            this.speedSlider.value = 20; this.speedInput.value = 20;
            this.angleSlider.value = 35; this.angleInput.value = 35;
            this.heightSlider.value = 25; this.heightInput.value = 25;
            this.setAirResistanceToggle(false);
            alert("🧪 EXPERIMENTO 4 CREADO:\n\nLanzamiento desde una torre de 25m. Al lanzar desde altura, el ángulo de máximo alcance no es 45°, sino menor (aprox 35°). ¡Compruébalo probando 35° vs 45°!");
        }
        this.updateParamsFromUI();
        this.fireLauncher();
    }

    evaluateQuizAnswer(btn) {
        const isCorrect = btn.dataset.correct === 'true';
        const feedbackEl = document.getElementById('quizFeedback');

        document.querySelectorAll('.quiz-opt-btn').forEach(b => {
            b.classList.remove('correct', 'wrong');
        });

        if (isCorrect) {
            btn.classList.add('correct');
            feedbackEl.className = 'quiz-feedback success';
            feedbackEl.textContent = '🎉 ¡CORRECTO! En la altura máxima (Apex), el proyectil se detiene verticalmente antes de volver a bajar (vy = 0), pero conserva su velocidad horizontal (vx).';
            audioEngine.playTargetHit();
        } else {
            btn.classList.add('wrong');
            feedbackEl.className = 'quiz-feedback error';
            feedbackEl.textContent = '❌ Incorrecto. Piénsalo así: al llegar a lo más alto de la curva, el objeto no sube ni baja por un instante. Por eso vy = 0.';
            audioEngine.playCrash();
        }
        feedbackEl.classList.remove('hidden');
    }

    fireLauncher() {
        // Store past trajectory in history if existing
        if (this.physics.trajectoryPoints.length > 5) {
            this.renderer.historyTrajectories.push({
                points: [...this.physics.trajectoryPoints],
                color: this.selectedPreset.color,
                presetName: this.selectedPreset.name
            });
            if (this.renderer.historyTrajectories.length > 8) {
                this.renderer.historyTrajectories.shift(); // keep max 8
            }
        }

        this.updateParamsFromUI();
        this.isRunning = true;
        this.isPaused = false;
        this.fireBtn.classList.add('hidden');
        this.pauseBtn.classList.remove('hidden');
        this.pauseBtn.disabled = false;

        audioEngine.playCannonBoom();
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        this.pauseBtn.innerHTML = this.isPaused ? '<i class="fa-solid fa-play"></i> REANUDAR' : '<i class="fa-solid fa-pause"></i> PAUSAR';
    }

    stepSim() {
        if (!this.isRunning) {
            this.fireLauncher();
            this.isPaused = true;
        }
        this.physics.step(0.02);
        this.updateHUD();
    }

    clearHistory() {
        this.renderer.historyTrajectories = [];
        this.physics.reset();
        this.updateParamsFromUI();
        this.updateHUD();
        audioEngine.playClick();
    }

    resetSimulation() {
        this.isRunning = false;
        this.isPaused = false;
        this.fireBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
        this.physics.reset();
        this.updateParamsFromUI();
        this.updateHUD();
        audioEngine.playClick();
    }

    updateHUD() {
        // Real Simulation Metrics
        this.hudTime.textContent = `${this.physics.flightTime.toFixed(2)} s`;
        this.hudRange.textContent = `${this.physics.range.toFixed(2)} m`;
        this.hudMaxHeight.textContent = `${this.physics.maxHeight.toFixed(2)} m`;

        // Theoretical Vacuum Metrics Calculation
        const v0 = parseFloat(this.speedInput.value);
        const angleRad = (parseFloat(this.angleInput.value) * Math.PI) / 180;
        const v0x = v0 * Math.cos(angleRad);
        const v0y = v0 * Math.sin(angleRad);
        const g = parseFloat(this.gravityInput.value) || 9.81;
        const y0 = parseFloat(this.heightInput.value);

        const yMaxTheory = Math.max(0, y0 + (v0y * v0y) / (2 * g));
        const disc = v0y * v0y + 2 * g * y0;
        const tFlightTheory = disc >= 0 ? (v0y + Math.sqrt(disc)) / g : 0;
        const RTheory = v0x * tFlightTheory;

        if (this.hudTimeTheory) this.hudTimeTheory.textContent = `/ ${tFlightTheory.toFixed(2)}s (Teór)`;
        if (this.hudRangeTheory) this.hudRangeTheory.textContent = `/ ${RTheory.toFixed(2)}m (Teór)`;
        if (this.hudMaxHeightTheory) this.hudMaxHeightTheory.textContent = `/ ${yMaxTheory.toFixed(2)}m (Teór)`;

        document.getElementById('rValRange').textContent = `${this.physics.range.toFixed(2)} m`;
        document.getElementById('rValMaxH').textContent = `${this.physics.maxHeight.toFixed(2)} m`;
        document.getElementById('rValTime').textContent = `${this.physics.flightTime.toFixed(2)} s`;

        const pt = this.physics.trajectoryPoints[this.physics.trajectoryPoints.length - 1];
        if (pt) {
            this.hudSpeed.textContent = `${pt.v.toFixed(2)} m/s`;
            this.hudEnergy.textContent = `${(pt.Ek + pt.Ep).toFixed(1)} J`;
        }
    }

    updateProbeCard() {
        const pt = this.renderer.probe.snappedPoint;
        if (!pt) return;

        document.getElementById('probeTime').textContent = pt.t.toFixed(2);
        document.getElementById('probeX').textContent = pt.x.toFixed(2);
        document.getElementById('probeY').textContent = pt.y.toFixed(2);
        document.getElementById('probeVel').textContent = pt.v.toFixed(2);
        document.getElementById('probeAngle').textContent = ((Math.atan2(pt.vy, pt.vx) * 180) / Math.PI).toFixed(1);
        document.getElementById('probeEk').textContent = pt.Ek.toFixed(1);
        document.getElementById('probeEp').textContent = pt.Ep.toFixed(1);
        document.getElementById('probeEdrag').textContent = pt.Edrag.toFixed(1);
    }

    initCharts() {
        // Energy Chart (Bar Chart)
        const ctxEnergy = document.getElementById('energyChartCanvas').getContext('2d');
        this.energyChart = new Chart(ctxEnergy, {
            type: 'bar',
            data: {
                labels: ['Cinética (Ek)', 'Potencial (Ep)', 'Perdida Drag (Ed)', 'Total'],
                datasets: [{
                    data: [0, 0, 0, 0],
                    backgroundColor: ['#38BDF8', '#10B981', '#A855F7', '#F59E0B']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { ticks: { color: '#94A3B8' } }
                }
            }
        });

        // Height vs Time Line Chart
        const ctxHeightTime = document.getElementById('heightTimeChartCanvas').getContext('2d');
        this.heightTimeChart = new Chart(ctxHeightTime, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Altura y(t)',
                    data: [],
                    borderColor: '#38BDF8',
                    borderWidth: 2,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { ticks: { color: '#94A3B8' } }
                }
            }
        });
    }

    updateCharts() {
        const pt = this.physics.trajectoryPoints[this.physics.trajectoryPoints.length - 1];
        if (!pt) return;

        // Energy chart update
        this.energyChart.data.datasets[0].data = [
            pt.Ek.toFixed(1),
            pt.Ep.toFixed(1),
            pt.Edrag.toFixed(1),
            (pt.Ek + pt.Ep + pt.Edrag).toFixed(1)
        ];
        this.energyChart.update('none');

        // Height vs Time chart update (sample max 30 points)
        const samplePts = this.physics.trajectoryPoints.filter((_, i) => i % Math.max(1, Math.floor(this.physics.trajectoryPoints.length / 30)) === 0);
        this.heightTimeChart.data.labels = samplePts.map(p => p.t.toFixed(1) + 's');
        this.heightTimeChart.data.datasets[0].data = samplePts.map(p => p.y.toFixed(1));
        this.heightTimeChart.update('none');
    }

    checkTargetCollision() {
        if (!this.renderer.target.active || !this.isRunning) return;

        const targetX = this.renderer.target.x;
        const targetR = this.renderer.target.radius;
        const pt = this.physics.trajectoryPoints[this.physics.trajectoryPoints.length - 1];

        if (pt && Math.abs(pt.x - targetX) <= targetR && pt.y <= 1.0) {
            this.renderer.triggerExplosion(pt.x, pt.y);
            audioEngine.playTargetHit();

            this.targetHitPopup.classList.remove('hidden');
            setTimeout(() => this.targetHitPopup.classList.add('hidden'), 2500);
        }
    }

    setAppMode(mode) {
        if (mode === 'lab') {
            // Mode 1: Laboratorio Libre
            this.exitChallengeMode();
            this.showTotalVelVector.checked = true;
            this.showVelComponents.checked = false;
            this.showForceVectors.checked = false;
            this.showAccelVector.checked = false;
            this.renderer.showTotalVel = true;
            this.renderer.showVelComp = false;
            this.renderer.showForces = false;
            this.renderer.showAccel = false;
            this.switchTab('launch');
        } else if (mode === 'vectors') {
            // Mode 2: Vectores y Fuerza
            this.exitChallengeMode();
            this.showTotalVelVector.checked = true;
            this.showVelComponents.checked = true;
            this.showForceVectors.checked = true;
            this.showAccelVector.checked = true;
            this.renderer.showTotalVel = true;
            this.renderer.showVelComp = true;
            this.renderer.showForces = true;
            this.renderer.showAccel = true;
            this.switchTab('vectors-tab');
        } else if (mode === 'compare') {
            // Mode 3: Comparador
            this.exitChallengeMode();
            this.showIdealTrajectory.checked = true;
            this.renderer.showIdeal = true;
            this.switchTab('theory-step-tab');
        } else if (mode === 'challenge') {
            // Mode 4: Desafío Gamificado
            this.challengeModal.classList.remove('hidden');
        }
    }

    switchTab(tabId) {
        this.tabBtns.forEach(b => b.classList.remove('active'));
        this.tabPages.forEach(p => p.classList.remove('active'));
        const targetBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
        if (targetBtn) targetBtn.classList.add('active');
        const targetPage = document.getElementById(`tab-${tabId}`);
        if (targetPage) targetPage.classList.add('active');
    }

    startChallengeLevel(level) {
        this.challenge.active = true;
        this.challenge.level = level;
        this.challenge.attempts = 0;

        this.challengeHudBanner.classList.remove('hidden');
        this.renderer.target.active = true;

        if (level === 1) {
            this.challenge.currentGoal = "Acierta en el centro de la diana ubicada a 42.5 metros.";
            this.chHudLevelTag.textContent = "Nivel 1";
            this.chHudTitle.textContent = "🎯 Diana a Distancia Fija";
            this.chHudGoal.textContent = this.challenge.currentGoal;
            this.renderer.target.x = 42.5;
            this.renderer.target.y = 0;
            this.renderer.obstacle.active = false;
            this.windSlider.value = 0;
            this.windInput.value = 0;
        } else if (level === 2) {
            this.challenge.currentGoal = "Dispara por encima del muro de 18m y acierta en la diana a 65m.";
            this.chHudLevelTag.textContent = "Nivel 2";
            this.chHudTitle.textContent = "🏰 Sobre la Muralla";
            this.chHudGoal.textContent = this.challenge.currentGoal;
            this.renderer.target.x = 65.0;
            this.renderer.target.y = 0;
            this.renderer.obstacle.active = true;
            this.renderer.obstacle.x = 35.0;
            this.renderer.obstacle.height = 18.0;
            this.renderer.obstacle.width = 4.0;
            this.windSlider.value = 0;
            this.windInput.value = 0;
        } else if (level === 3) {
            this.challenge.currentGoal = "Supera el viento en contra (-20 m/s) y el muro para hacer blanco a 75m.";
            this.chHudLevelTag.textContent = "Nivel 3";
            this.chHudTitle.textContent = "💨 Huracán & Muro";
            this.chHudGoal.textContent = this.challenge.currentGoal;
            this.renderer.target.x = 75.0;
            this.renderer.target.y = 0;
            this.renderer.obstacle.active = true;
            this.renderer.obstacle.x = 45.0;
            this.renderer.obstacle.height = 12.0;
            this.renderer.obstacle.width = 4.0;
            this.windSlider.value = -20;
            this.windInput.value = -20;
        }

        this.chHudAttempts.textContent = this.challenge.attempts;
        this.chHudScore.textContent = this.challenge.score;
        this.updateParamsFromUI();
        this.resetSimulation();
    }

    exitChallengeMode() {
        this.challenge.active = false;
        this.challengeHudBanner.classList.add('hidden');
        this.renderer.obstacle.active = false;
        audioEngine.playClick();
    }

    checkTargetCollision() {
        const pt = this.physics.trajectoryPoints[this.physics.trajectoryPoints.length - 1];
        if (!pt) return;

        const targetX = this.renderer.target.x;
        const targetY = this.renderer.target.y;
        const targetR = this.renderer.target.radius;

        const distError = Math.hypot(pt.x - targetX, pt.y - targetY);

        if (distError <= targetR) {
            // Target Hit - Calculate Rating
            this.renderer.triggerExplosion(pt.x, pt.y);
            audioEngine.playTargetHit();

            let stars = '⭐⭐⭐';
            let pts = 1000;
            let feedback = '¡Excelente precisión! Impresionante tiro en el centro.';

            if (distError > 2.0) {
                stars = '⭐';
                pts = 300;
                feedback = '¡Rozaste el borde exterior de la diana! Buen trabajo.';
            } else if (distError > 1.0) {
                stars = '⭐⭐';
                pts = 600;
                feedback = '¡Gran tiro! Muy cerca del centro perfecto.';
            }

            this.challenge.score += pts;
            this.chHudScore.textContent = this.challenge.score;

            // Populate Victory Modal
            this.victoryStars.textContent = stars;
            this.victoryFeedbackMsg.textContent = feedback;
            this.vStatDist.textContent = `${distError.toFixed(2)} m del centro`;
            this.vStatAttempts.textContent = `${this.challenge.attempts} intento(s)`;
            this.vStatScore.textContent = `+${pts} Pts (Total: ${this.challenge.score})`;

            setTimeout(() => {
                this.challengeVictoryModal.classList.remove('hidden');
            }, 600);
        } else {
            // Missed Target - Show Feedback
            if (this.challenge.active) {
                this.challenge.attempts++;
                this.chHudAttempts.textContent = this.challenge.attempts;
            }
        }
    }

    updateLoop(dt) {
        if (this.isRunning && !this.isPaused) {
            this.physics.step(dt * this.simSpeed);
            this.updateHUD();
            this.updateCharts();

            // Obstacle collision check during flight
            if (this.renderer.obstacle.active) {
                const pt = this.physics.trajectoryPoints[this.physics.trajectoryPoints.length - 1];
                const obs = this.renderer.obstacle;
                if (pt && Math.abs(pt.x - obs.x) <= obs.width / 2 && pt.y <= obs.height) {
                    this.renderer.triggerExplosion(pt.x, pt.y);
                    audioEngine.playCrash();
                    this.physics.isFinished = true;
                }
            }

            if (this.physics.isFinished) {
                this.isRunning = false;
                this.fireBtn.classList.remove('hidden');
                this.pauseBtn.classList.add('hidden');
                audioEngine.playImpactThud();
                this.checkTargetCollision();
            }
        }

        this.renderer.render(this.physics, this.selectedPreset);
    }
}
