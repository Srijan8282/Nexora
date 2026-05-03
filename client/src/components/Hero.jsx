import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets';

const Hero = () => {
    const navigate = useNavigate();
    const canvasRef = useRef(null);
    const mouseRef = useRef({ x: 0.5, y: 0.5 });
    const sectionRef = useRef(null);

    // ── 3D Canvas: wireframe sphere + particles + connecting lines ──
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let W, H, raf;
        const resize = () => {
            W = canvas.width = canvas.offsetWidth;
            H = canvas.height = canvas.offsetHeight;
        };
        resize();

        const spherePoints = [];
        const RINGS = 10;
        const PER_RING = 22;

        const buildSphere = () => {
            spherePoints.length = 0;
            const R = Math.min(W, H) * 0.26;
            for (let i = 0; i <= RINGS; i++) {
                const phi = (Math.PI * i) / RINGS;
                for (let j = 0; j < PER_RING; j++) {
                    const theta = (2 * Math.PI * j) / PER_RING;
                    spherePoints.push({
                        ox: R * Math.sin(phi) * Math.cos(theta),
                        oy: R * Math.sin(phi) * Math.sin(theta),
                        oz: R * Math.cos(phi),
                        ring: i, idx: j, R,
                    });
                }
            }
        };
        buildSphere();

        // Lighter pastel-toned particles to suit the light bg
        const particles = Array.from({ length: 55 }, () => ({
            x: Math.random(),
            y: Math.random(),
            vx: (Math.random() - 0.5) * 0.0003,
            vy: -0.0001 - Math.random() * 0.0003,
            r: 1 + Math.random() * 2,
            alpha: 0.12 + Math.random() * 0.3,
        }));

        let rotX = 0, rotY = 0, rotZ = 0, time = 0;

        const project = (x, y, z, mx, my) => {
            const tiltX = (my - 0.5) * 0.45;
            const tiltY = (mx - 0.5) * 0.45;
            let y1 = y * Math.cos(rotX + tiltX) - z * Math.sin(rotX + tiltX);
            let z1 = y * Math.sin(rotX + tiltX) + z * Math.cos(rotX + tiltX);
            let x2 = x * Math.cos(rotY + tiltY) + z1 * Math.sin(rotY + tiltY);
            let z2 = -x * Math.sin(rotY + tiltY) + z1 * Math.cos(rotY + tiltY);
            let x3 = x2 * Math.cos(rotZ) - y1 * Math.sin(rotZ);
            let y3 = x2 * Math.sin(rotZ) + y1 * Math.cos(rotZ);
            const fov = 900;
            const s = fov / (fov + z2);
            return { sx: W / 2 + x3 * s, sy: H / 2 + y3 * s, scale: s, depth: z2 };
        };

        const draw = () => {
            ctx.clearRect(0, 0, W, H);
            time += 0.004;
            rotY = time * 0.5;
            rotX = time * 0.18;
            rotZ = time * 0.07;

            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;
            const R = spherePoints[0]?.R || Math.min(W, H) * 0.26;

            const projected = spherePoints.map(p => ({
                ...project(p.ox, p.oy, p.oz, mx, my),
                ring: p.ring, idx: p.idx,
            }));

            // Ring connections — soft indigo/violet for light bg
            for (let i = 0; i <= RINGS; i++) {
                const ring = projected.filter(p => p.ring === i);
                ctx.beginPath();
                ring.forEach((p, k) => {
                    k === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
                });
                ctx.closePath();
                const a = Math.max(0, (ring[0]?.depth + R) / (2 * R) || 0);
                ctx.strokeStyle = `rgba(109,77,200,${0.06 + 0.16 * a})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }

            // Meridian connections
            for (let j = 0; j < PER_RING; j++) {
                const col = projected.filter(p => p.idx === j);
                ctx.beginPath();
                col.forEach((p, k) => {
                    k === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
                });
                ctx.strokeStyle = `rgba(99,102,241,0.07)`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

            // Sphere dots
            projected.forEach(p => {
                const a = Math.max(0, (p.depth + R) / (2 * R));
                const r = Math.max(0.4, p.scale * 1.6);
                ctx.beginPath();
                ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
                const g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, r * 3);
                g.addColorStop(0, `rgba(124,58,237,${0.55 * a})`);
                g.addColorStop(1, `rgba(99,102,241,0)`);
                ctx.fillStyle = g;
                ctx.fill();
            });

            // Soft central glow
            const cx = W / 2, cy = H / 2;
            const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55);
            glow.addColorStop(0, `rgba(180,160,240,0.07)`);
            glow.addColorStop(1, `rgba(0,0,0,0)`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(cx, cy, R * 0.55, 0, Math.PI * 2);
            ctx.fill();

            // Floating particles
            particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(124,58,237,${p.alpha})`;
                ctx.fill();
                p.x += p.vx;
                p.y += p.vy;
                if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
                if (p.x < -0.02) p.x = 1.02;
                if (p.x > 1.02) p.x = -0.02;
            });

            // Connecting lines
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = (particles[i].x - particles[j].x) * W;
                    const dy = (particles[i].y - particles[j].y) * H;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 100) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x * W, particles[i].y * H);
                        ctx.lineTo(particles[j].x * W, particles[j].y * H);
                        ctx.strokeStyle = `rgba(109,77,200,${0.1 * (1 - dist / 100)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            raf = requestAnimationFrame(draw);
        };
        draw();

        const onResize = () => { resize(); buildSphere(); };
        window.addEventListener('resize', onResize);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
    }, []);

    useEffect(() => {
        const onMove = (e) => {
            const el = sectionRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            mouseRef.current = {
                x: (e.clientX - rect.left) / rect.width,
                y: (e.clientY - rect.top) / rect.height,
            };
        };
        const el = sectionRef.current;
        if (el) el.addEventListener('mousemove', onMove);
        return () => { if (el) el.removeEventListener('mousemove', onMove); };
    }, []);

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');

                .hero-section {
                    position: relative;
                    min-height: 100vh;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: 120px 16px 80px;
                    overflow: hidden;
                    /* Original background image preserved exactly */
                    background: url('/gradientBackground.png') center center / cover no-repeat fixed;
                    font-family: 'DM Sans', sans-serif;
                }

                /* Canvas sits on top of bg image but behind content */
                .hero-canvas {
                    position: absolute;
                    inset: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                    z-index: 0;
                }

                /* ── Perspective SVG grid ─── */
                .hero-grid-3d {
                    position: absolute;
                    bottom: 0; left: 0; right: 0;
                    height: 45%;
                    pointer-events: none;
                    z-index: 0;
                    overflow: hidden;
                    opacity: 0.5;
                }
                .hero-grid-3d svg { width: 100%; height: 100%; }

                /* ── CSS 3D orbital rings — tinted to match pastel bg ── */
                .hero-rings-wrap {
                    position: absolute;
                    inset: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                    z-index: 0;
                    perspective: 900px;
                }
                .hero-ring {
                    position: absolute;
                    border-radius: 50%;
                    pointer-events: none;
                }
                .hero-ring-1 {
                    width: 520px; height: 520px;
                    border: 1px solid rgba(124,58,237,0.12);
                    animation: ringRotate1 18s linear infinite;
                }
                .hero-ring-2 {
                    width: 720px; height: 720px;
                    border: 1px solid rgba(99,102,241,0.08);
                    animation: ringRotate2 26s linear infinite reverse;
                }
                .hero-ring-3 {
                    width: 360px; height: 360px;
                    border: 1px solid rgba(236,72,153,0.09);
                    animation: ringRotate3 13s linear infinite;
                }
                @keyframes ringRotate1 {
                    from { transform: rotateX(72deg) rotateZ(0deg); }
                    to   { transform: rotateX(72deg) rotateZ(360deg); }
                }
                @keyframes ringRotate2 {
                    from { transform: rotateX(74deg) rotateZ(0deg); }
                    to   { transform: rotateX(74deg) rotateZ(360deg); }
                }
                @keyframes ringRotate3 {
                    from { transform: rotateX(70deg) rotateZ(0deg); }
                    to   { transform: rotateX(70deg) rotateZ(360deg); }
                }

                /* ── Orbital glow dots ────── */
                .hero-dot {
                    position: absolute;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 1;
                }
                .hero-dot-1 {
                    width: 8px; height: 8px;
                    background: #7c3aed;
                    box-shadow: 0 0 12px 4px rgba(124,58,237,0.5);
                    top: calc(50% - 260px); left: 50%; margin-left: -4px;
                    transform-origin: 4px 260px;
                    animation: ringRotate1 18s linear infinite;
                }
                .hero-dot-2 {
                    width: 6px; height: 6px;
                    background: #6366f1;
                    box-shadow: 0 0 10px 3px rgba(99,102,241,0.55);
                    top: calc(50% - 360px); left: 50%; margin-left: -3px;
                    transform-origin: 3px 360px;
                    animation: ringRotate2 26s linear infinite reverse;
                }
                .hero-dot-3 {
                    width: 5px; height: 5px;
                    background: #ec4899;
                    box-shadow: 0 0 9px 3px rgba(236,72,153,0.5);
                    top: calc(50% - 180px); left: 50%; margin-left: -2.5px;
                    transform-origin: 2.5px 180px;
                    animation: ringRotate3 13s linear infinite;
                }

                /* ── Content ──────────────── */
                .hero-content {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                /* ── Badge ────────────────── */
                .hero-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 7px 18px;
                    border-radius: 100px;
                    background: rgba(255, 255, 255, 0.65);
                    border: 1px solid rgba(124,58,237,0.25);
                    font-size: 12.5px;
                    color: #6d28d9;
                    letter-spacing: 0.3px;
                    margin-bottom: 28px;
                    backdrop-filter: blur(10px);
                    box-shadow: 0 2px 12px rgba(124,58,237,0.1);
                    animation: heroFadeUp 0.8s ease both;
                }
                .hero-badge-dot {
                    width: 6px; height: 6px;
                    border-radius: 50%;
                    background: #7c3aed;
                    box-shadow: 0 0 7px rgba(124,58,237,0.7);
                    animation: heroPulse 2s ease-in-out infinite;
                }
                @keyframes heroPulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50%       { transform: scale(1.6); opacity: 0.4; }
                }

                /* ── Headline — dark text for light bg ── */
                .hero-headline {
                    font-family: 'Syne', sans-serif;
                    font-weight: 800;
                    font-size: clamp(36px, 5.5vw, 72px);
                    line-height: 1.1;
                    letter-spacing: -2px;
                    color: #1e1b4b;
                    margin-bottom: 20px;
                    animation: heroFadeUp 0.8s 0.12s ease both;
                }
                .hero-headline-accent {
                    background: linear-gradient(125deg, #7c3aed 0%, #6366f1 50%, #ec4899 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                /* ── Desc ─────────────────── */
                .hero-desc {
                    font-size: 16px;
                    line-height: 1.75;
                    color: #4b5563;
                    max-width: 520px;
                    margin: 0 auto 38px;
                    animation: heroFadeUp 0.8s 0.24s ease both;
                }

                /* ── Buttons ──────────────── */
                .hero-buttons {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    gap: 14px;
                    animation: heroFadeUp 0.8s 0.36s ease both;
                }

                .hero-btn-primary {
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 14px 34px;
                    border-radius: 14px;
                    border: none;
                    background: linear-gradient(135deg, #7c3aed 0%, #6366f1 60%, #0891b2 100%);
                    color: #fff;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    box-shadow:
                        0 0 0 1px rgba(255,255,255,0.15) inset,
                        0 4px 24px rgba(124,58,237,0.4),
                        0 1px 3px rgba(0,0,0,0.1);
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                .hero-btn-primary::before {
                    content: '';
                    position: absolute;
                    top: 0; left: -60%;
                    width: 50%; height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                    transform: skewX(-18deg);
                    transition: left 0.5s ease;
                }
                .hero-btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow:
                        0 0 0 1px rgba(255,255,255,0.2) inset,
                        0 8px 36px rgba(124,58,237,0.55),
                        0 2px 6px rgba(0,0,0,0.12);
                }
                .hero-btn-primary:hover::before { left: 140%; }
                .hero-btn-primary:active { transform: scale(0.97); }

                /* Secondary button — white frosted glass on light bg */
                .hero-btn-secondary {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 14px 30px;
                    border-radius: 14px;
                    background: rgba(255, 255, 255, 0.6);
                    border: 1px solid rgba(124,58,237,0.2);
                    color: #4c1d95;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    backdrop-filter: blur(10px);
                    box-shadow: 0 2px 12px rgba(124,58,237,0.08);
                    transition: background 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s;
                }
                .hero-btn-secondary:hover {
                    background: rgba(255, 255, 255, 0.85);
                    border-color: rgba(124,58,237,0.4);
                    box-shadow: 0 4px 20px rgba(124,58,237,0.15);
                    transform: translateY(-1px);
                }
                .hero-btn-secondary:active { transform: scale(0.97); }

                /* ── Animations ───────────── */
                @keyframes heroFadeUp {
                    from { opacity: 0; transform: translateY(24px); }
                    to   { opacity: 1; transform: translateY(0); }
                }

                /* ── Responsive ───────────── */
                @media (max-width: 639px) {
                    .hero-section { padding: 100px 20px 60px; }
                    .hero-headline { letter-spacing: -1.2px; }
                    .hero-desc { font-size: 14.5px; }
                    .hero-btn-primary,
                    .hero-btn-secondary { padding: 12px 24px; font-size: 14px; }
                    .hero-ring-1 { width: 300px; height: 300px; }
                    .hero-ring-2 { width: 430px; height: 430px; }
                    .hero-ring-3 { display: none; }
                }
            `}</style>

            <div className='hero-section' ref={sectionRef}>
                <canvas ref={canvasRef} className='hero-canvas' />
                <div className='hero-grid-3d'>
                    <svg viewBox="0 0 1200 420" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="pgfade" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="white" stopOpacity="1" />
                                <stop offset="40%" stopColor="white" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="pgline" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="rgba(109,77,200,0)" />
                                <stop offset="100%" stopColor="rgba(109,77,200,0.25)" />
                            </linearGradient>
                        </defs>
                        {[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map((i, k) => (
                            <line key={k}
                                x1={600 + i * 12} y1={0}
                                x2={600 + i * 360} y2={420}
                                stroke="url(#pgline)" strokeWidth="0.7" />
                        ))}
                        {[0.1,0.22,0.36,0.50,0.63,0.76,0.87,0.95,1].map((t, k) => (
                            <line key={k}
                                x1={600 - t * 1800} y1={t * 420}
                                x2={600 + t * 1800} y2={t * 420}
                                stroke="rgba(109,77,200,0.15)"
                                strokeWidth="0.6"
                                opacity={0.2 + t * 0.8} />
                        ))}
                        <rect x="0" y="0" width="1200" height="420" fill="url(#pgfade)" />
                    </svg>
                </div>

                <div className='hero-rings-wrap'>
                    <div className='hero-ring hero-ring-1' />
                    <div className='hero-ring hero-ring-2' />
                    <div className='hero-ring hero-ring-3' />
                </div>


                <div className='hero-dot hero-dot-1' />
                <div className='hero-dot hero-dot-2' />
                <div className='hero-dot hero-dot-3' />


                <div className='hero-content'>
                    <div className='hero-badge'>
                        <span className='hero-badge-dot' />
                        Powered by cutting-edge AI models
                    </div>

                    <h1 className='hero-headline'>
                        Unleash Your Creativity <br />
                        with{' '}
                        <span className='hero-headline-accent'>AI-Powered Tools</span>
                    </h1>

                    <p className='hero-desc'>
                        Transform your ideas into reality with our cutting-edge AI solutions.
                    </p>

                    <div className='hero-buttons'>
                        <button
                            onClick={() => navigate('/ai')}
                            className='hero-btn-primary'
                        >
                            Start Creating Now
                        </button>
                        <button className='hero-btn-secondary'>
                            Learn More
                        </button>
                    </div>

                    <div className='flex items-center gap-4 mt-8 text-sm text-gray-600'>
                        <img src={assets.user_group} alt="" className='h-8' /> Trusted by 10,000+ creators worldwide
                    </div>
                </div>

            </div>
        </>
    )
}

export default Hero