// import React from 'react'
// import { AiToolsData } from '../assets/assets'
// import { useNavigate } from 'react-router-dom'
// import {useUser} from '@clerk/react'


// const AiTools = () => {
//     const navigate = useNavigate()
//     const {user} = useUser();
//   return (
//     <div className='px-4 sm:px-20 xl:px-32 my-24'>
//         <div className='text-center'>
//             <h2 className='text-3xl font-bold text-gray-800 mb-4 font-semibold'>Explore Our AI Tools</h2>
//             <p className='text-gray-500 max-w-lg mx-auto'>Everything you need to unleash your creativity with AI. Create, Enhance and Optimize.</p>
//         </div>

//         <div className='flex flex-wrap mt-8 justify-center'>
//             {AiToolsData.map((tool, index) => (
//                 <div key={index} className='p-8 m-4 max-w-xs rounded-lg bg-[#FDFDFE] shadow-lg border border-gray-100 hover:translate-y-1 transition-all duration-300 cursor-pointer' onClick={()=> user && navigate(tool.path)}>
//                     <tool.Icon className='h-12 w-12 mb-4 text-white p-3 rounded-xl' style=
//                     {{background: `linear-gradient(to bottom, ${tool.bg.from}, ${tool.bg.to})`}} />

//                     <h3 className='mt-6 text-xl font-semibold text-gray-800 mb-2'>{tool.title}</h3>
//                     <p className='text-gray-400 text-sm max-w-[95%]'>{tool.description}</p>
//                 </div>
//             ))}
//         </div>
      
//     </div>
//   )
// }

// export default AiTools

import React, { useRef, useEffect, useState } from 'react'
import { AiToolsData } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { useUser } from '@clerk/react'


const isTouchDevice = () =>
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0)


const FlipCard = ({ tool, index, onClick }) => {
    const [flipped, setFlipped]   = useState(false)
    const [visible, setVisible]   = useState(false)
    const ref     = useRef(null)
    const isTouch = useRef(false)

    // Detect touch once on mount
    useEffect(() => {
        isTouch.current = isTouchDevice()
    }, [])

    // Staggered entrance via IntersectionObserver
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setVisible(true) },
            { threshold: 0.12 }
        )
        if (ref.current) observer.observe(ref.current)
        return () => observer.disconnect()
    }, [])

    // Tap outside to close flip on mobile
    useEffect(() => {
        if (!flipped || !isTouch.current) return
        const handleOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setFlipped(false)
        }
        document.addEventListener('touchstart', handleOutside)
        return () => document.removeEventListener('touchstart', handleOutside)
    }, [flipped])

    // Touch: 1st tap = flip, 2nd tap = navigate
    // Desktop: hover = flip, click = navigate
    const handleClick = (e) => {
        if (isTouch.current) {
            if (!flipped) {
                e.stopPropagation()
                setFlipped(true)
            } else {
                onClick()
            }
        } else {
            onClick()
        }
    }

    return (
        <div
            ref={ref}
            className='ait-flip-outer'
            style={{ transitionDelay: `${index * 0.08}s` }}
            data-visible={visible}
            onMouseEnter={() => !isTouch.current && setFlipped(true)}
            onMouseLeave={() => !isTouch.current && setFlipped(false)}
            onClick={handleClick}
        >
            <div className={`ait-flip-inner${flipped ? ' ait-flipped' : ''}`}>

                <div className='ait-face ait-face-front'>
                    <div className='ait-face-orb' style={{
                        background: `radial-gradient(circle, ${tool.bg.from}40 0%, transparent 70%)`
                    }} />

                    <div className='ait-face-front-content'>
                        <div className='ait-icon-ring' style={{
                            background: `linear-gradient(135deg, ${tool.bg.from}20, ${tool.bg.to}20)`,
                            borderColor: `${tool.bg.from}50`
                        }}>
                            <tool.Icon
                                className='ait-tool-icon'
                                style={{ background: `linear-gradient(to bottom, ${tool.bg.from}, ${tool.bg.to})` }}
                            />
                        </div>

                        <h3 className='ait-tool-title'>{tool.title}</h3>
                        <p className='ait-tool-desc'>{tool.description}</p>

                        <div className='ait-hint'>
                            <span className='ait-hint-desktop'>Hover to explore</span>
                            <span className='ait-hint-mobile'>Tap to explore</span>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M5 12h14M12 5l7 7-7 7"/>
                            </svg>
                        </div>
                    </div>

                    <div className='ait-corner ait-corner-tl' />
                    <div className='ait-corner ait-corner-br' />
                </div>

                <div className='ait-face ait-face-back' style={{
                    background: `linear-gradient(145deg, ${tool.bg.from}, ${tool.bg.to})`
                }}>
                    <div className='ait-back-glow' />
                    <div className='ait-back-grid' />

                    <div className='ait-face-back-content'>
                        <tool.Icon className='ait-tool-icon-back' />
                        <h3 className='ait-back-title'>{tool.title}</h3>
                        <p className='ait-back-desc'>{tool.description}</p>

                        <div className='ait-back-cta'>
                            <span>Open Tool</span>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M5 12h14M12 5l7 7-7 7"/>
                            </svg>
                        </div>

                        <p className='ait-back-mobile-tip'>Tap "Open Tool" to continue</p>
                    </div>
                </div>

            </div>
        </div>
    )
}

// Main component
const AiTools = () => {
    const navigate = useNavigate()
    const { user }  = useUser()

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

                .ait-section {
                    position: relative;
                    padding: 100px 16px 120px;
                    overflow: hidden;
                    background: url('/gradientBackground.png') center center / cover no-repeat fixed;
                    font-family: 'DM Sans', sans-serif;
                }
                .ait-section::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: rgba(255,255,255,0.4);
                    pointer-events: none;
                    z-index: 0;
                }
                @media (min-width: 640px)  { .ait-section { padding: 100px 60px 120px; } }
                @media (min-width: 1280px) { .ait-section { padding: 100px 100px 120px; } }

                /* Animated blobs */
                .ait-blob {
                    position: absolute;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 0;
                }
                .ait-blob-1 {
                    width: 420px; height: 420px;
                    top: -80px; left: -100px;
                    background: radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%);
                    animation: aitBlobDrift 16s ease-in-out infinite alternate;
                }
                .ait-blob-2 {
                    width: 320px; height: 320px;
                    bottom: -60px; right: -60px;
                    background: radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%);
                    animation: aitBlobDrift 20s ease-in-out infinite alternate-reverse;
                }
                .ait-blob-3 {
                    width: 240px; height: 240px;
                    top: 40%; right: 15%;
                    background: radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%);
                    animation: aitBlobDrift 13s ease-in-out infinite alternate;
                }
                @keyframes aitBlobDrift {
                    from { transform: translate(0,0) scale(1); }
                    to   { transform: translate(30px,-40px) scale(1.1); }
                }

                .ait-inner { position: relative; z-index: 1; }
                .ait-heading-wrap {
                    text-align: center;
                    margin-bottom: 60px;
                    animation: aitFadeUp 0.7s ease both;
                }
                .ait-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    padding: 6px 16px;
                    border-radius: 100px;
                    background: rgba(255,255,255,0.7);
                    border: 1px solid rgba(124,58,237,0.25);
                    font-size: 12px;
                    color: #6d28d9;
                    letter-spacing: 0.4px;
                    margin-bottom: 18px;
                    backdrop-filter: blur(10px);
                    box-shadow: 0 2px 12px rgba(124,58,237,0.08);
                }
                .ait-badge-dot {
                    width: 6px; height: 6px;
                    border-radius: 50%;
                    background: #7c3aed;
                    box-shadow: 0 0 7px rgba(124,58,237,0.8);
                    animation: aitPulse 2s ease-in-out infinite;
                }
                @keyframes aitPulse {
                    0%,100% { transform: scale(1); opacity: 1; }
                    50%     { transform: scale(1.7); opacity: 0.35; }
                }
                .ait-title {
                    font-family: 'Syne', sans-serif;
                    font-size: clamp(30px, 4vw, 46px);
                    font-weight: 800;
                    color: #1e1b4b;
                    letter-spacing: -1.5px;
                    line-height: 1.1;
                    margin-bottom: 14px;
                }
                .ait-title-accent {
                    background: linear-gradient(125deg, #7c3aed 0%, #6366f1 50%, #ec4899 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .ait-subtitle {
                    color: #6b7280;
                    max-width: 460px;
                    margin: 0 auto;
                    font-size: 15.5px;
                    line-height: 1.7;
                }


                .ait-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 28px;
                    max-width: 1080px;
                    margin: 0 auto;
                }
                @media (max-width: 860px)  { .ait-grid { grid-template-columns: repeat(2, 1fr); } }
                @media (max-width: 540px)  { .ait-grid { grid-template-columns: 1fr; } }

                .ait-flip-outer {
                    height: 300px;
                    perspective: 1000px;
                    cursor: pointer;
                    /* Entrance: hidden until IntersectionObserver fires */
                    opacity: 0;
                    transform: translateY(36px);
                    transition:
                        opacity 0.55s ease,
                        transform 0.55s ease;
                }
                .ait-flip-outer[data-visible="true"] {
                    opacity: 1;
                    transform: translateY(0);
                }

                /* ── INNER (flips) ── */
                .ait-flip-inner {
                    position: relative;
                    width: 100%; height: 100%;
                    transform-style: preserve-3d;
                    transition: transform 0.65s cubic-bezier(0.23, 1, 0.32, 1);
                }
                .ait-flip-inner.ait-flipped {
                    transform: rotateY(180deg);
                }

                /* ── Shared face rules ── */
                .ait-face {
                    position: absolute;
                    inset: 0;
                    border-radius: 22px;
                    backface-visibility: hidden;
                    -webkit-backface-visibility: hidden;
                    overflow: hidden;
                }

                .ait-face-front {
                    background: rgba(255,255,255,0.78);
                    border: 1px solid rgba(255,255,255,0.95);
                    box-shadow:
                        0 4px 32px rgba(109,77,200,0.1),
                        0 1px 4px rgba(0,0,0,0.05);
                    backdrop-filter: blur(18px);
                    -webkit-backdrop-filter: blur(18px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: box-shadow 0.3s;
                }
                .ait-flip-outer:hover .ait-face-front {
                    box-shadow:
                        0 12px 40px rgba(109,77,200,0.18),
                        0 2px 8px rgba(0,0,0,0.07);
                }

                .ait-face-orb {
                    position: absolute;
                    width: 200px; height: 200px;
                    top: -40px; right: -40px;
                    border-radius: 50%;
                    pointer-events: none;
                }

                .ait-face-front-content {
                    position: relative;
                    z-index: 1;
                    padding: 28px 26px;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    justify-content: center;
                }

                /* Icon ring */
                .ait-icon-ring {
                    width: 64px; height: 64px;
                    border-radius: 16px;
                    border: 1px solid;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 16px;
                    box-shadow: 0 4px 14px rgba(0,0,0,0.06);
                    transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
                }
                .ait-flip-outer:hover .ait-icon-ring {
                    transform: scale(1.1) rotate(-5deg);
                }

                .ait-tool-icon {
                    height: 38px; width: 38px;
                    color: white;
                    padding: 9px;
                    border-radius: 11px;
                    display: block;
                    flex-shrink: 0;
                }

                .ait-tool-title {
                    font-family: 'Syne', sans-serif;
                    font-size: 17px;
                    font-weight: 700;
                    color: #1e1b4b;
                    margin-bottom: 6px;
                    letter-spacing: -0.3px;
                }
                .ait-tool-desc {
                    color: #9ca3af;
                    font-size: 12.5px;
                    line-height: 1.65;
                    max-width: 95%;
                }

                /* ── Adaptive hint text ── */
                .ait-hint {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    margin-top: 14px;
                    font-size: 11px;
                    color: #c4b5fd;
                    font-weight: 500;
                    letter-spacing: 0.3px;
                    opacity: 0;
                    transform: translateY(5px);
                    transition: opacity 0.3s 0.05s, transform 0.3s 0.05s;
                }
                .ait-flip-outer:hover .ait-hint {
                    opacity: 1;
                    transform: translateY(0);
                }

                /* Desktop: show "Hover…", hide "Tap…" */
                .ait-hint-mobile  { display: none; }
                .ait-hint-desktop { display: inline; }

                /* Touch devices: reverse */
                @media (hover: none) and (pointer: coarse) {
                    .ait-hint-desktop { display: none; }
                    .ait-hint-mobile  { display: inline; }
                    /* Always show hint on touch so user knows to tap */
                    .ait-hint {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                /* Corner brackets */
                .ait-corner {
                    position: absolute;
                    width: 14px; height: 14px;
                    border-style: solid;
                    border-color: rgba(124,58,237,0.2);
                    pointer-events: none;
                    transition: border-color 0.3s;
                }
                .ait-flip-outer:hover .ait-corner {
                    border-color: rgba(124,58,237,0.55);
                }
                .ait-corner-tl {
                    top: 14px; left: 14px;
                    border-width: 2px 0 0 2px;
                    border-radius: 3px 0 0 0;
                }
                .ait-corner-br {
                    bottom: 14px; right: 14px;
                    border-width: 0 2px 2px 0;
                    border-radius: 0 0 3px 0;
                }


                .ait-face-back {
                    transform: rotateY(180deg);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .ait-back-glow {
                    position: absolute; inset: 0;
                    background: radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.22) 0%, transparent 60%);
                    pointer-events: none;
                }
                .ait-back-grid {
                    position: absolute; inset: 0;
                    background-image:
                        linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px);
                    background-size: 26px 26px;
                    pointer-events: none;
                }

                .ait-face-back-content {
                    position: relative;
                    z-index: 1;
                    padding: 28px 26px;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    height: 100%;
                    justify-content: center;
                    width: 100%;
                }

                .ait-tool-icon-back {
                    height: 40px; width: 40px;
                    color: rgba(255,255,255,0.9);
                    margin-bottom: 14px;
                    background: rgba(255,255,255,0.18) !important;
                    border-radius: 11px;
                    padding: 9px;
                    flex-shrink: 0;
                }
                .ait-back-title {
                    font-family: 'Syne', sans-serif;
                    font-size: 20px;
                    font-weight: 800;
                    color: #ffffff;
                    margin-bottom: 8px;
                    letter-spacing: -0.5px;
                }
                .ait-back-desc {
                    color: rgba(255,255,255,0.72);
                    font-size: 12.5px;
                    line-height: 1.65;
                    margin-bottom: 20px;
                }

                /* CTA button on back */
                .ait-back-cta {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 20px;
                    border-radius: 100px;
                    background: rgba(255,255,255,0.2);
                    border: 1px solid rgba(255,255,255,0.45);
                    color: #ffffff;
                    font-size: 13px;
                    font-weight: 500;
                    backdrop-filter: blur(6px);
                    transition: background 0.2s, transform 0.2s, box-shadow 0.2s;
                    letter-spacing: 0.2px;
                    user-select: none;
                }
                .ait-back-cta:hover {
                    background: rgba(255,255,255,0.32);
                    transform: translateX(3px);
                    box-shadow: 0 4px 16px rgba(0,0,0,0.12);
                }

                /* Mobile tip — only visible on touch devices */
                .ait-back-mobile-tip {
                    display: none;
                    margin-top: 10px;
                    font-size: 10.5px;
                    color: rgba(255,255,255,0.5);
                    letter-spacing: 0.2px;
                }
                @media (hover: none) and (pointer: coarse) {
                    .ait-back-mobile-tip { display: block; }
                }

                @keyframes aitFadeUp {
                    from { opacity: 0; transform: translateY(24px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>

            <div className='ait-section'>
                <div className='ait-blob ait-blob-1' />
                <div className='ait-blob ait-blob-2' />
                <div className='ait-blob ait-blob-3' />

                <div className='ait-inner'>

                    {/* ── Heading ── */}
                    <div className='ait-heading-wrap'>
                        <div className='ait-badge'>
                            <span className='ait-badge-dot' />
                            AI-Powered Suite
                        </div>
                        <h2 className='ait-title'>
                            Explore Our <span className='ait-title-accent'>AI Tools</span>
                        </h2>
                        <p className='ait-subtitle'>
                            Everything you need to unleash your creativity with AI. Create, Enhance and Optimize.
                        </p>
                    </div>

                    {/* ── Cards grid — same map/logic/props as original ── */}
                    <div className='ait-grid'>
                        {AiToolsData.map((tool, index) => (
                            <FlipCard
                                key={index}
                                tool={tool}
                                index={index}
                                onClick={() => user && navigate(tool.path)}
                            />
                        ))}
                    </div>

                </div>
            </div>
        </>
    )
}

export default AiTools