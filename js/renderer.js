/* ==========================================================================
   CANVAS RENDERER & VISUAL GRAPHICS ENGINE
   ========================================================================== */

class SimRenderer {
    constructor(canvas, wrapper) {
        this.canvas = canvas;
        this.wrapper = wrapper;
        this.ctx = canvas.getContext('2d');

        // Camera & Viewport Transformation
        this.scale = 18; // Pixels per meter (default zoom)
        this.offsetX = 80; // Margin left in pixels
        this.offsetY = canvas.height - 100; // Ground level in pixels

        // World drag panning
        this.isPanning = false;
        this.panStartX = 0;
        this.panStartY = 0;

        // Visual Options
        this.showTotalVel = true;
        this.showVelComp = true;
        this.showForces = false;
        this.showAccel = false;
        this.showIdeal = true;
        this.showTimeDots = true;

        // Past trajectories history
        this.historyTrajectories = []; // Array of [{points, color, presetName}]

        // Interactive Tool States
        this.tape = {
            active: true,
            p1: { x: 0, y: 0 },
            p2: { x: 30, y: 15 },
            dragging: null // 'p1' or 'p2'
        };

        this.target = {
            active: true,
            x: 40,
            y: 0,
            radius: 3, // meters
            dragging: false
        };

        this.obstacle = {
            active: false,
            x: 35,
            width: 4,
            height: 18
        };

        this.probe = {
            active: true,
            x: 20,
            y: 10,
            dragging: false,
            snappedPoint: null
        };

        this.particles = []; // Visual particle explosions

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const rect = this.wrapper.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.scale(dpr, dpr);

        this.width = rect.width;
        this.height = rect.height;

        this.offsetY = this.height - 80;
    }

    // Convert Physics World (Meters) to Screen Pixels
    worldToScreen(x, y) {
        return {
            sx: this.offsetX + x * this.scale,
            sy: this.offsetY - y * this.scale
        };
    }

    // Convert Screen Pixels to Physics World (Meters)
    screenToWorld(sx, sy) {
        return {
            wx: (sx - this.offsetX) / this.scale,
            wy: (this.offsetY - sy) / this.scale
        };
    }

    render(physics, currentPreset) {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // 1. Sky & Environment Background
        this.drawEnvironment(physics.gravity);

        // 2. Grid & Axis
        this.drawGrid();

        // 3. Target Diana
        if (this.target.active) {
            this.drawTarget();
        }

        // 3.5 Obstacle Wall
        if (this.obstacle.active) {
            this.drawObstacle();
        }

        // 4. Past Trajectories History
        this.drawHistoryTrajectories();

        // 5. Ideal Parabola (without drag)
        if (this.showIdeal && physics.idealPoints.length > 0) {
            this.drawIdealTrajectory(physics.idealPoints);
        }

        // 6. Current Physics Trajectory
        if (physics.trajectoryPoints.length > 0) {
            this.drawActiveTrajectory(physics.trajectoryPoints, currentPreset.color);
        }

        // 7. Cannon Launcher
        this.drawCannon(physics);

        // 8. Projectile Object (If active)
        if (physics.trajectoryPoints.length > 0) {
            const currentPoint = physics.trajectoryPoints[physics.trajectoryPoints.length - 1];
            this.drawProjectile(currentPoint, currentPreset);

            // Draw Vectors at object position
            this.drawVectors(currentPoint, physics);
        }

        // 9. Particles / Explosions
        this.updateAndDrawParticles();

        // 10. Interactive Tools (Tape Measure & Probe Inspector)
        if (this.tape.active) {
            this.drawTapeMeasure();
        }

        if (this.probe.active) {
            this.drawProbeTool(physics);
        }
    }

    drawEnvironment(gravity) {
        // Sky Gradient based on gravity / environment preset
        let topColor = '#0F172A';
        let bottomColor = '#1E293B';
        let groundColor = '#15803D'; // Earth green

        if (Math.abs(gravity - 1.62) < 0.1) {
            // Moon - dark space & grey regolith
            topColor = '#030712';
            bottomColor = '#111827';
            groundColor = '#4B5563';
        } else if (Math.abs(gravity - 3.71) < 0.1) {
            // Mars - reddish atmosphere
            topColor = '#451A03';
            bottomColor = '#78350F';
            groundColor = '#B45309';
        } else if (Math.abs(gravity - 24.79) < 0.1) {
            // Jupiter - deep orange gas
            topColor = '#3B0764';
            bottomColor = '#581C87';
            groundColor = '#9A3412';
        }

        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.offsetY);
        skyGrad.addColorStop(0, topColor);
        skyGrad.addColorStop(1, bottomColor);

        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, this.width, this.offsetY);

        // Ground Fill
        const groundGrad = this.ctx.createLinearGradient(0, this.offsetY, 0, this.height);
        groundGrad.addColorStop(0, groundColor);
        groundGrad.addColorStop(0.1, '#0F172A');
        groundGrad.addColorStop(1, '#020617');

        this.ctx.fillStyle = groundGrad;
        this.ctx.fillRect(0, this.offsetY, this.width, this.height - this.offsetY);

        // Ground top highlight line
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.offsetY);
        this.ctx.lineTo(this.width, this.offsetY);
        this.ctx.stroke();
    }

    drawGrid() {
        // Grid spacing calculation
        let gridMeterStep = 5;
        if (this.scale > 30) gridMeterStep = 2;
        if (this.scale < 10) gridMeterStep = 10;
        if (this.scale < 5) gridMeterStep = 20;

        const startMeterX = Math.floor((-this.offsetX) / (this.scale * gridMeterStep)) * gridMeterStep;
        const endMeterX = Math.ceil((this.width - this.offsetX) / (this.scale * gridMeterStep)) * gridMeterStep;

        const endMeterY = Math.ceil(this.offsetY / (this.scale * gridMeterStep)) * gridMeterStep;

        this.ctx.lineWidth = 1;
        this.ctx.font = '10px JetBrains Mono';
        this.ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';

        // Vertical Grid Lines (X axis meters)
        for (let gx = startMeterX; gx <= endMeterX; gx += gridMeterStep) {
            const { sx } = this.worldToScreen(gx, 0);

            this.ctx.strokeStyle = (gx % (gridMeterStep * 2) === 0) ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.05)';
            this.ctx.beginPath();
            this.ctx.moveTo(sx, 0);
            this.ctx.lineTo(sx, this.offsetY);
            this.ctx.stroke();

            // Label
            if (gx >= 0 && sx > 20 && sx < this.width - 20) {
                this.ctx.fillText(`${gx}m`, sx - 8, this.offsetY + 16);
            }
        }

        // Horizontal Grid Lines (Y axis height meters)
        for (let gy = 0; gy <= endMeterY; gy += gridMeterStep) {
            const { sy } = this.worldToScreen(0, gy);

            this.ctx.strokeStyle = (gy % (gridMeterStep * 2) === 0) ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.05)';
            this.ctx.beginPath();
            this.ctx.moveTo(0, sy);
            this.ctx.lineTo(this.width, sy);
            this.ctx.stroke();

            // Label
            if (gy > 0 && sy < this.offsetY - 10) {
                this.ctx.fillText(`${gy}m`, this.offsetX - 35, sy + 4);
            }
        }
    }

    drawCannon(physics) {
        const { sx, sy } = this.worldToScreen(0, physics.y0);

        // Height Platform Stand Tower
        if (physics.y0 > 0) {
            const groundPos = this.worldToScreen(0, 0);
            this.ctx.fillStyle = '#334155';
            this.ctx.strokeStyle = '#475569';
            this.ctx.lineWidth = 2;
            this.ctx.fillRect(sx - 12, sy, 24, groundPos.sy - sy);
            this.ctx.strokeRect(sx - 12, sy, 24, groundPos.sy - sy);

            // Measurement marks on elevator pole
            this.ctx.strokeStyle = '#94A3B8';
            this.ctx.beginPath();
            for (let yMark = 0; yMark <= physics.y0; yMark += 2) {
                const markPos = this.worldToScreen(0, yMark);
                this.ctx.moveTo(sx - 10, markPos.sy);
                this.ctx.lineTo(sx + 10, markPos.sy);
            }
            this.ctx.stroke();
        }

        // Cannon Pivot Wheel
        this.ctx.fillStyle = '#1E293B';
        this.ctx.strokeStyle = '#38BDF8';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, 18, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Rotatable Cannon Barrel
        this.ctx.save();
        this.ctx.translate(sx, sy);
        this.ctx.rotate(-physics.angleRad); // Negative because canvas Y increases downwards

        const barrelLength = 42;
        const barrelWidth = 20;

        // Metallic gradient barrel
        const barrelGrad = this.ctx.createLinearGradient(0, -barrelWidth / 2, 0, barrelWidth / 2);
        barrelGrad.addColorStop(0, '#64748B');
        barrelGrad.addColorStop(0.5, '#F1F5F9');
        barrelGrad.addColorStop(1, '#334155');

        this.ctx.fillStyle = barrelGrad;
        this.ctx.strokeStyle = '#0F172A';
        this.ctx.lineWidth = 2;
        this.ctx.fillRect(0, -barrelWidth / 2, barrelLength, barrelWidth);
        this.ctx.strokeRect(0, -barrelWidth / 2, barrelLength, barrelWidth);

        // Barrel muzzle rim
        this.ctx.fillStyle = '#38BDF8';
        this.ctx.fillRect(barrelLength - 4, -barrelWidth / 2 - 2, 6, barrelWidth + 4);

        this.ctx.restore();
    }

    drawIdealTrajectory(points) {
        if (points.length < 2) return;

        this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([6, 6]);

        this.ctx.beginPath();
        const start = this.worldToScreen(points[0].x, points[0].y);
        this.ctx.moveTo(start.sx, start.sy);

        for (let i = 1; i < points.length; i++) {
            const pos = this.worldToScreen(points[i].x, points[i].y);
            this.ctx.lineTo(pos.sx, pos.sy);
        }
        this.ctx.stroke();
        this.ctx.setLineDash([]); // Reset line dash
    }

    drawActiveTrajectory(points, color) {
        if (points.length < 2) return;

        // Curved Trajectory Line
        this.ctx.strokeStyle = color || '#38BDF8';
        this.ctx.lineWidth = 3.5;
        this.ctx.beginPath();

        const firstPos = this.worldToScreen(points[0].x, points[0].y);
        this.ctx.moveTo(firstPos.sx, firstPos.sy);

        for (let i = 1; i < points.length; i++) {
            const pos = this.worldToScreen(points[i].x, points[i].y);
            this.ctx.lineTo(pos.sx, pos.sy);
        }
        this.ctx.stroke();

        // Time Dots (every 0.2 seconds)
        if (this.showTimeDots) {
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.strokeStyle = color || '#38BDF8';
            this.ctx.lineWidth = 1.5;

            let lastTimeDot = 0;
            for (const pt of points) {
                if (pt.t - lastTimeDot >= 0.2 || pt === points[points.length - 1]) {
                    const pos = this.worldToScreen(pt.x, pt.y);
                    this.ctx.beginPath();
                    this.ctx.arc(pos.sx, pos.sy, 3.5, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.stroke();
                    lastTimeDot = pt.t;
                }
            }
        }
    }

    drawHistoryTrajectories() {
        this.historyTrajectories.forEach(traj => {
            if (traj.points.length < 2) return;
            this.ctx.strokeStyle = traj.color;
            this.ctx.globalAlpha = 0.5;
            this.ctx.lineWidth = 2.5;

            this.ctx.beginPath();
            const startPos = this.worldToScreen(traj.points[0].x, traj.points[0].y);
            this.ctx.moveTo(startPos.sx, startPos.sy);

            for (let i = 1; i < traj.points.length; i++) {
                const pos = this.worldToScreen(traj.points[i].x, traj.points[i].y);
                this.ctx.lineTo(pos.sx, pos.sy);
            }
            this.ctx.stroke();
            this.ctx.globalAlpha = 1.0;
        });
    }

    drawProjectile(pt, preset) {
        const { sx, sy } = this.worldToScreen(pt.x, pt.y);
        const radiusPx = Math.max(8, (preset.diameter / 2) * this.scale);

        this.ctx.save();
        this.ctx.translate(sx, sy);

        // Rotation angle based on velocity direction
        const rotAngle = Math.atan2(-pt.vy, pt.vx);
        this.ctx.rotate(rotAngle);

        // Render shape based on preset
        this.ctx.fillStyle = preset.color;
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = 2;

        if (preset.shape === 'sphere') {
            this.ctx.beginPath();
            this.ctx.arc(0, 0, radiusPx, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();

            // Sphere sheen highlight
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            this.ctx.beginPath();
            this.ctx.arc(-radiusPx * 0.3, -radiusPx * 0.3, radiusPx * 0.35, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (preset.shape === 'box') {
            this.ctx.fillRect(-radiusPx, -radiusPx * 0.7, radiusPx * 2, radiusPx * 1.4);
            this.ctx.strokeRect(-radiusPx, -radiusPx * 0.7, radiusPx * 2, radiusPx * 1.4);
        } else {
            // Default styled circle marker
            this.ctx.beginPath();
            this.ctx.arc(0, 0, radiusPx, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawVectors(pt, physics) {
        const { sx, sy } = this.worldToScreen(pt.x, pt.y);
        const scaleFac = 2.5; // Scale factor for visual vector arrow length

        // 1. Total Velocity Vector
        if (this.showTotalVel) {
            const vxPx = pt.vx * scaleFac;
            const vyPx = -pt.vy * scaleFac; // canvas Y inverted
            this.drawArrow(sx, sy, sx + vxPx, sy + vyPx, '#38BDF8', 'V', `${pt.v.toFixed(1)} m/s`);
        }

        // 2. Velocity Components
        if (this.showVelComp) {
            const vxPx = pt.vx * scaleFac;
            const vyPx = -pt.vy * scaleFac;

            // Vx horizontal
            this.drawArrow(sx, sy, sx + vxPx, sy, '#06B6D4', 'Vx', `${pt.vx.toFixed(1)} m/s`);
            // Vy vertical
            this.drawArrow(sx, sy, sx, sy + vyPx, '#06B6D4', 'Vy', `${pt.vy.toFixed(1)} m/s`);
        }

        // 3. Acceleration Vector
        if (this.showAccel) {
            const axPx = pt.ax * 4;
            const ayPx = -pt.ay * 4;
            const aTotal = Math.sqrt(pt.ax * pt.ax + pt.ay * pt.ay);
            this.drawArrow(sx, sy, sx + axPx, sy + ayPx, '#F59E0B', 'a', `${aTotal.toFixed(1)} m/s²`);
        }

        // 4. Force Vectors (Gravity & Drag)
        if (this.showForces) {
            // Fg (Gravity force downwards)
            const Fg = physics.mass * physics.gravity;
            this.drawArrow(sx, sy, sx, sy + Math.min(60, Fg * 0.2), '#EF4444', 'Fg', `${Fg.toFixed(0)} N`);

            // Fd (Drag force opposite to velocity)
            if (physics.enableDrag && pt.v > 0.1) {
                const Fd = 0.5 * physics.airDensity * physics.dragCoeff * physics.area * pt.v * pt.v;
                const FdxPx = -(pt.vx / pt.v) * Math.min(60, Fd * 0.2);
                const FdyPx = (pt.vy / pt.v) * Math.min(60, Fd * 0.2);
                this.drawArrow(sx, sy, sx + FdxPx, sy + FdyPx, '#A855F7', 'Fd', `${Fd.toFixed(1)} N`);
            }
        }
    }

    drawArrow(fromX, fromY, toX, toY, color, label, valText) {
        const headLen = 10;
        const dx = toX - fromX;
        const dy = toY - fromY;
        const len = Math.sqrt(dx * dx + dy * dy);

        if (len < 5) return; // Don't draw tiny arrow

        const angle = Math.atan2(dy, dx);

        this.ctx.strokeStyle = color;
        this.ctx.fillStyle = color;
        this.ctx.lineWidth = 2.5;

        // Shaft
        this.ctx.beginPath();
        this.ctx.moveTo(fromX, fromY);
        this.ctx.lineTo(toX, toY);
        this.ctx.stroke();

        // Arrow Head
        this.ctx.beginPath();
        this.ctx.moveTo(toX, toY);
        this.ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
        this.ctx.closePath();
        this.ctx.fill();

        // Text Tag
        if (label) {
            this.ctx.font = '11px JetBrains Mono';
            this.ctx.fillText(`${label}: ${valText}`, toX + 8, toY + 4);
        }
    }

    drawTarget() {
        const { sx, sy } = this.worldToScreen(this.target.x, this.target.y);
        const radiusPx = this.target.radius * this.scale;

        // Outer rings
        const colors = ['#EF4444', '#FFFFFF', '#EF4444', '#FFFFFF', '#F59E0B'];
        for (let i = 0; i < 5; i++) {
            const r = radiusPx * (1 - i * 0.2);
            if (r <= 0) break;
            this.ctx.fillStyle = colors[i];
            this.ctx.beginPath();
            this.ctx.arc(sx, sy, r, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Distance label banner
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        this.ctx.strokeStyle = '#EF4444';
        this.ctx.lineWidth = 1.5;
        this.ctx.fillRect(sx - 35, sy + radiusPx + 6, 70, 20);
        this.ctx.strokeRect(sx - 35, sy + radiusPx + 6, 70, 20);

        this.ctx.font = '11px JetBrains Mono';
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`🎯 ${this.target.x.toFixed(1)}m`, sx, sy + radiusPx + 20);
        this.ctx.textAlign = 'left'; // Reset
    }

    drawObstacle() {
        const { sx, sy } = this.worldToScreen(this.obstacle.x, this.obstacle.height);
        const groundPos = this.worldToScreen(this.obstacle.x, 0);
        const widthPx = this.obstacle.width * this.scale;
        const heightPx = groundPos.sy - sy;

        // Brick wall texture / style
        this.ctx.fillStyle = '#78350F';
        this.ctx.strokeStyle = '#451A03';
        this.ctx.lineWidth = 2;
        this.ctx.fillRect(sx - widthPx / 2, sy, widthPx, heightPx);
        this.ctx.strokeRect(sx - widthPx / 2, sy, widthPx, heightPx);

        // Brick pattern lines
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        for (let yBrick = sy; yBrick <= groundPos.sy; yBrick += 12) {
            this.ctx.moveTo(sx - widthPx / 2, yBrick);
            this.ctx.lineTo(sx + widthPx / 2, yBrick);
        }
        this.ctx.stroke();

        // Label
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '10px JetBrains Mono';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`🧱 Muro (${this.obstacle.height}m)`, sx, sy - 6);
        this.ctx.textAlign = 'left';
    }

    drawTapeMeasure() {
        const pos1 = this.worldToScreen(this.tape.p1.x, this.tape.p1.y);
        const pos2 = this.worldToScreen(this.tape.p2.x, this.tape.p2.y);

        // Dashed Tape Line
        this.ctx.strokeStyle = '#F59E0B';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([4, 4]);

        this.ctx.beginPath();
        this.ctx.moveTo(pos1.sx, pos1.sy);
        this.ctx.lineTo(pos2.sx, pos2.sy);
        this.ctx.stroke();

        this.ctx.setLineDash([]);

        // Handle points P1 and P2
        [pos1, pos2].forEach((pos, idx) => {
            this.ctx.fillStyle = '#F59E0B';
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(pos.sx, pos.sy, 6, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        });

        // Calculation Stats
        const dxM = Math.abs(this.tape.p2.x - this.tape.p1.x);
        const dyM = Math.abs(this.tape.p2.y - this.tape.p1.y);
        const distanceM = Math.sqrt(dxM * dxM + dyM * dyM);

        const midSx = (pos1.sx + pos2.sx) / 2;
        const midSy = (pos1.sy + pos2.sy) / 2;

        // Label Badge
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        this.ctx.strokeStyle = '#F59E0B';
        this.ctx.lineWidth = 1;
        this.ctx.fillRect(midSx - 60, midSy - 25, 120, 36);
        this.ctx.strokeRect(midSx - 60, midSy - 25, 120, 36);

        this.ctx.font = '10px JetBrains Mono';
        this.ctx.fillStyle = '#F59E0B';
        this.ctx.fillText(`📏 ${distanceM.toFixed(2)} m`, midSx - 52, midSy - 10);
        this.ctx.fillStyle = '#94A3B8';
        this.ctx.fillText(`Δx:${dxM.toFixed(1)}m  Δy:${dyM.toFixed(1)}m`, midSx - 52, midSy + 4);
    }

    drawProbeTool(physics) {
        const { sx, sy } = this.worldToScreen(this.probe.x, this.probe.y);

        // Snap to closest trajectory point
        const closestPt = physics.getClosestPoint(this.probe.x, this.probe.y, 4.0);
        this.probe.snappedPoint = closestPt;

        let drawSx = sx;
        let drawSy = sy;

        if (closestPt) {
            const snapPos = this.worldToScreen(closestPt.x, closestPt.y);
            drawSx = snapPos.sx;
            drawSy = snapPos.sy;

            // Highlight glow on trajectory point
            this.ctx.strokeStyle = '#38BDF8';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.arc(drawSx, drawSy, 10, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        // Magnifying Crosshair
        this.ctx.strokeStyle = '#06B6D4';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(drawSx, drawSy, 14, 0, Math.PI * 2);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(drawSx - 20, drawSy);
        this.ctx.lineTo(drawSx + 20, drawSy);
        this.ctx.moveTo(drawSx, drawSy - 20);
        this.ctx.lineTo(drawSx, drawSy + 20);
        this.ctx.stroke();
    }

    triggerExplosion(x, y) {
        const { sx, sy } = this.worldToScreen(x, y);
        for (let i = 0; i < 35; i++) {
            this.particles.push({
                x: sx,
                y: sy,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.8) * 12,
                color: ['#F59E0B', '#EF4444', '#10B981', '#38BDF8'][Math.floor(Math.random() * 4)],
                life: 1.0,
                radius: Math.random() * 4 + 2
            });
        }
    }

    updateAndDrawParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.3; // Gravity
            p.life -= 0.025;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1.0;
        }
    }
}
