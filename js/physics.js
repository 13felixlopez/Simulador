/* ==========================================================================
   PHYSICS INTEGRATION ENGINE & TRAJECTORY COMPUTATIONS
   ========================================================================== */

class PhysicsEngine {
    constructor() {
        this.reset();
    }

    reset() {
        this.time = 0;
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.ax = 0;
        this.ay = 0;
        
        // Initial state copies
        this.x0 = 0;
        this.y0 = 0;
        this.v0 = 0;
        this.angleRad = 0;

        // Object parameters
        this.mass = 17.6;
        this.diameter = 0.18;
        this.area = Math.PI * Math.pow(this.diameter / 2, 2);
        this.dragCoeff = 0.47;

        // Environment parameters
        this.gravity = 9.81;
        this.airDensity = 1.225;
        this.enableDrag = true;
        this.windX = 0;

        // Tracking history
        this.trajectoryPoints = []; // [{t, x, y, vx, vy, ax, ay, Ek, Ep, Edrag}]
        this.idealPoints = [];      // [{x, y}]
        this.isFinished = false;
        this.maxHeight = 0;
        this.range = 0;
        this.flightTime = 0;
        this.energyLost = 0;
    }

    configure(params) {
        this.reset();

        this.v0 = params.v0;
        this.angleRad = (params.angleDeg * Math.PI) / 180;
        this.x0 = 0;
        this.y0 = params.y0;

        this.x = this.x0;
        this.y = this.y0;
        this.vx = this.v0 * Math.cos(this.angleRad);
        this.vy = this.v0 * Math.sin(this.angleRad);

        this.mass = params.mass;
        this.diameter = params.diameter;
        this.area = Math.PI * Math.pow(this.diameter / 2, 2);
        this.dragCoeff = params.dragCoeff;

        this.gravity = params.gravity;
        this.airDensity = params.airDensity;
        this.enableDrag = params.enableDrag;
        this.windX = params.windX || 0;

        this.maxHeight = this.y0;

        // Record starting point
        this.recordPoint();

        // Calculate theoretical ideal trajectory without drag for comparison
        this.calculateIdealTrajectory();
    }

    // RK4 Numerical Integration Step
    step(dt) {
        if (this.isFinished) return;

        // Sub-stepping for ultra stability and accuracy
        const subSteps = 10;
        const subDt = dt / subSteps;

        for (let i = 0; i < subSteps; i++) {
            if (this.y < 0 && this.vy <= 0) {
                this.y = 0;
                this.isFinished = true;
                break;
            }

            this.rk4Step(subDt);
            this.time += subDt;

            if (this.y > this.maxHeight) {
                this.maxHeight = this.y;
            }
        }

        this.range = this.x;
        this.flightTime = this.time;
        this.recordPoint();
    }

    rk4Step(dt) {
        // Calculate derivatives for RK4
        const calcDerivatives = (vx, vy) => {
            let fx = 0;
            let fy = -this.gravity;

            if (this.enableDrag && this.airDensity > 0) {
                const vRelX = vx - this.windX;
                const vRelY = vy;
                const vRel = Math.sqrt(vRelX * vRelX + vRelY * vRelY);

                if (vRel > 1e-6) {
                    const Fd = 0.5 * this.airDensity * this.dragCoeff * this.area * vRel * vRel;
                    fx -= (Fd * (vRelX / vRel)) / this.mass;
                    fy -= (Fd * (vRelY / vRel)) / this.mass;

                    // Calculate work done by drag force: F_d * v_rel * dt
                    const dWork = Fd * vRel * dt;
                    this.energyLost += dWork;
                }
            }

            return { ax: fx, ay: fy };
        };

        // k1
        const d1 = calcDerivatives(this.vx, this.vy);

        // k2
        const vx2 = this.vx + 0.5 * dt * d1.ax;
        const vy2 = this.vy + 0.5 * dt * d1.ay;
        const d2 = calcDerivatives(vx2, vy2);

        // k3
        const vx3 = this.vx + 0.5 * dt * d2.ax;
        const vy3 = this.vy + 0.5 * dt * d2.ay;
        const d3 = calcDerivatives(vx3, vy3);

        // k4
        const vx4 = this.vx + dt * d3.ax;
        const vy4 = this.vy + dt * d3.ay;
        const d4 = calcDerivatives(vx4, vy4);

        // Update accelerations for display
        this.ax = (d1.ax + 2 * d2.ax + 2 * d3.ax + d4.ax) / 6;
        this.ay = (d1.ay + 2 * d2.ay + 2 * d3.ay + d4.ay) / 6;

        // Update position and velocity
        this.x += dt * (this.vx + (dt / 6) * (d1.ax + d2.ax + d3.ax));
        this.y += dt * (this.vy + (dt / 6) * (d1.ay + d2.ay + d3.ay));

        this.vx += (dt / 6) * (d1.ax + 2 * d2.ax + 2 * d3.ax + d4.ax);
        this.vy += (dt / 6) * (d1.ay + 2 * d2.ay + 2 * d3.ay + d4.ay);
    }

    recordPoint() {
        const v = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        const Ek = 0.5 * this.mass * v * v;
        const Ep = Math.max(0, this.mass * this.gravity * this.y);
        const Edrag = this.energyLost;

        this.trajectoryPoints.push({
            t: this.time,
            x: this.x,
            y: Math.max(0, this.y),
            vx: this.vx,
            vy: this.vy,
            v: v,
            ax: this.ax,
            ay: this.ay,
            Ek: Ek,
            Ep: Ep,
            Edrag: Edrag
        });
    }

    calculateIdealTrajectory() {
        this.idealPoints = [];
        const v0x = this.v0 * Math.cos(this.angleRad);
        const v0y = this.v0 * Math.sin(this.angleRad);
        const g = this.gravity;

        if (g <= 0) {
            // Straight line in zero-gravity
            for (let t = 0; t <= 10; t += 0.1) {
                this.idealPoints.push({
                    x: this.x0 + v0x * t,
                    y: this.y0 + v0y * t
                });
            }
            return;
        }

        // Quadratic formula for ideal impact time: y0 + v0y*t - 0.5*g*t^2 = 0
        const discriminant = v0y * v0y + 2 * g * this.y0;
        if (discriminant < 0) return;

        const tFlight = (v0y + Math.sqrt(discriminant)) / g;
        const numSteps = 100;
        const dt = tFlight / numSteps;

        for (let i = 0; i <= numSteps; i++) {
            const t = i * dt;
            const xi = this.x0 + v0x * t;
            const yi = Math.max(0, this.y0 + v0y * t - 0.5 * g * t * t);
            this.idealPoints.push({ x: xi, y: yi, t: t });
        }
    }

    // Probe interpolation helper: find closest trajectory point to target (x, y) canvas coordinate
    getClosestPoint(x, y, maxDistanceMeters = 3) {
        if (this.trajectoryPoints.length === 0) return null;

        let closest = null;
        let minSqDist = Infinity;

        for (const pt of this.trajectoryPoints) {
            const dx = pt.x - x;
            const dy = pt.y - y;
            const sqDist = dx * dx + dy * dy;
            if (sqDist < minSqDist) {
                minSqDist = sqDist;
                closest = pt;
            }
        }

        if (Math.sqrt(minSqDist) <= maxDistanceMeters) {
            return closest;
        }
        return null;
    }
}

const physics = new PhysicsEngine();
