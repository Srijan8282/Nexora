import React from 'react'
import {assets} from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import {useClerk, UserButton, useUser} from '@clerk/react'

const Navbar = () => {
    const navigate = useNavigate()
    const {user} = useUser();
    const {openSignIn} = useClerk();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&display=swap');
        .nexora-nav {
          position: fixed;
          z-index: 50;
          top: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 32px;
          /* Light frosted glass — matches the pastel bg perfectly */
          background: rgba(255, 255, 255, 0.55);
          backdrop-filter: blur(20px) saturate(1.8);
          -webkit-backdrop-filter: blur(20px) saturate(1.8);
          border-bottom: 1px solid rgba(255, 255, 255, 0.7);
          box-shadow: 0 1px 24px rgba(160, 130, 210, 0.08);
          transition: background 0.3s ease, box-shadow 0.3s ease;
        }

        /* Subtle pastel shimmer strip matching bg colours */
        .nexora-nav::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(
            90deg,
            rgba(251, 182, 155, 0.5) 0%,
            rgba(180, 160, 230, 0.6) 40%,
            rgba(130, 190, 230, 0.5) 100%
          );
          pointer-events: none;
        }

        .nav-logo-img {
          width: 128px;
          /* Logo has dark navy text on black bg — multiply blend
             makes black bg disappear against the light navbar,
             leaving the colorful icon + dark text fully visible */
          mix-blend-mode: multiply;
          filter: drop-shadow(0 1px 3px rgba(100, 80, 160, 0.12));
          transition: filter 0.3s, transform 0.3s;
          cursor: pointer;
        }

        @media (min-width: 640px) {
          .nav-logo-img { width: 160px; }
        }

        .nav-logo-img:hover {
          filter: drop-shadow(0 2px 8px rgba(120, 80, 200, 0.22));
          transform: scale(1.02);
        }

        .nav-get-started {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 24px;
          border-radius: 100px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
          letter-spacing: 0.2px;
          cursor: pointer;
          border: none;
          position: relative;
          overflow: hidden;
          color: #ffffff;
          background: linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #0891b2 100%);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.15) inset,
            0 4px 20px rgba(124,58,237,0.35),
            0 1px 4px rgba(0,0,0,0.08);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .nav-get-started::before {
          content: '';
          position: absolute;
          top: 0; left: -70%;
          width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transform: skewX(-18deg);
          transition: left 0.5s ease;
        }

        .nav-get-started:hover {
          transform: translateY(-1px);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.2) inset,
            0 6px 28px rgba(124,58,237,0.5),
            0 1px 4px rgba(0,0,0,0.1);
        }

        .nav-get-started:hover::before { left: 140%; }
        .nav-get-started:active { transform: scale(0.97); }

        .nav-get-started span,
        .nav-get-started svg {
          position: relative;
          z-index: 1;
        }
      `}</style>

      <div className='nexora-nav'>
        <img
          src={assets.logo}
          alt="Nexora logo"
          className='nav-logo-img'
          onClick={() => navigate('/')}
        />
        {
          user ? <UserButton /> : (
            <button onClick={openSignIn} className='nav-get-started'>
              <span>Get Started</span>
              <ArrowRight size={15} />
            </button>
          )
        }
      </div>
    </>
  )
}

export default Navbar