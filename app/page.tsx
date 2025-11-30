// app/page.tsx
'use client'; // This tells Next.js to render this component on the client side

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

// Helper Component for Word-by-Word Reveal
const SplitText = ({ children, className }: { children: string, className?: string }) => {
  const textRef = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    // Select all spans with class .word inside this specific paragraph
    const words = gsap.utils.toArray('.word');

    gsap.fromTo(words, 
      { 
        opacity: 0.1, // Start dim
        y: 10         // Start slightly down
      }, 
      { 
        opacity: 1, 
        y: 0, 
        duration: 0.5, 
        stagger: 0.02, // 0.02s delay between each word (The typing effect)
        ease: "power2.out",
        scrollTrigger: {
          trigger: textRef.current,
          start: "top 80%", // Start revealing when top of text hits 80% of screen
          toggleActions: "play none none reverse"
        }
      }
    );
  }, { scope: textRef });

  return (
    <p ref={textRef} className={className} style={{ lineHeight: '1.4' }}>
      {children.split(' ').map((word, i) => (
        <span key={i} className="word" style={{ display: 'inline-block', marginRight: '0.25em' }}>
          {word}
        </span>
      ))}
    </p>
  );
};

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const container = useRef(null);

  // This one hook handles ALL your animations safely
  useGSAP(() => {
    
    // 1. INIT LENIS (Smooth Scroll)
    const lenis = new Lenis();
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 2. HERO CURSOR ANIMATION
    const follower = document.querySelector('.cursor-follower') as HTMLElement;
    const images = document.querySelectorAll('.image-stack img');
    let currentImageIndex = 0;
    let lastX = 0, lastY = 0;
    let isVisible = false;
    let rotationTimeout: any;
    const clampRotation = gsap.utils.clamp(-20, 20);

    // Initial center
    gsap.set(follower, { xPercent: -50, yPercent: -50 });
    
    const xTo = gsap.quickTo(follower, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(follower, "y", { duration: 0.5, ease: "power3" });

    const handleMouseMove = (e: MouseEvent) => {
      // Disable cursor effect if scrolled down
      if (window.scrollY > window.innerHeight) return;
      
      if (!isVisible && follower) {
        follower.style.visibility = 'visible';
        isVisible = true;
      }

      xTo(e.clientX);
      yTo(e.clientY);

      const velocityX = e.clientX - lastX;
      gsap.to(follower, { 
        rotation: clampRotation(velocityX), 
        duration: 0.5, 
        overwrite: "auto" 
      });

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 100) {
        images[currentImageIndex].classList.remove('active');
        currentImageIndex = (currentImageIndex + 1) % images.length;
        images[currentImageIndex].classList.add('active');
      }

      lastX = e.clientX;
      lastY = e.clientY;

      clearTimeout(rotationTimeout);
      rotationTimeout = setTimeout(() => {
        gsap.to(follower, { rotation: 0, duration: 0.5 });
      }, 100);
    };

    window.addEventListener('mousemove', handleMouseMove);


    // 3. MARQUEE
    gsap.to('.marquee-content', { 
      xPercent: -100, 
      repeat: -1, 
      duration: 15, 
      ease: "linear" 
    });


    // 4. TEXT REVEAL
    const texts = gsap.utils.toArray('.reveal-text');
    texts.forEach((text: any) => {
      gsap.to(text, {
        scrollTrigger: {
          trigger: text,
          start: "top 75%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        },
        opacity: 1,
        y: 0,
        duration: 1.5,
        ease: "power3.out"
      });
    });


    // 5. SERVICES
    gsap.from('.service-item', {
      scrollTrigger: { trigger: ".services-section", start: "top 70%" },
      y: 50,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out"
    });


    // 6. WORK HORIZONTAL SCROLL
    const workContainer = document.querySelector('.work-container');
    gsap.to(workContainer, {
      xPercent: -75,
      ease: "none",
      scrollTrigger: {
        trigger: ".work-section",
        pin: true,
        scrub: 1,
        end: "+=3000"
      }
    });

    // Cleanup function (React best practice)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      lenis.destroy();
    };

  }, { scope: container }); // Scope ensures selectors only find elements inside this component

  return (
    <div ref={container} className="main-container">
      
      {/* HEADER */}
      <header className="main-header">
        <div className="logo">El-Roy Wisdom</div>
        <nav className="nav-links">
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#footer">Contact</a>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero-section">
        <h1>El-Roy Wisdom is a<br /> Product Designer passionate<br /> about digital experiences.</h1>
        <div className="cursor-follower">
          <div className="image-stack">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=500&auto=format&fit=crop" className="active" alt="" />
            <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=500&auto=format&fit=crop" alt="" />
            <img src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=500&auto=format&fit=crop" alt="" />
            <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=500&auto=format&fit=crop" alt="" />
            <img src="https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=500&auto=format&fit=crop" alt="" />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="marquee-section">
        <div className="marquee-track">
          <div className="marquee-content">STRATEGY — UI/UX — DEVELOPMENT — MOTION — </div>
          <div className="marquee-content">STRATEGY — UI/UX — DEVELOPMENT — MOTION — </div>
          <div className="marquee-content">STRATEGY — UI/UX — DEVELOPMENT — MOTION — </div>
        </div>
      </section>

      {/* ABOUT SECTION (Updated with SplitText) */}
      <section className="about-section" id="about">
        <div className="about-content">
          
          <SplitText className="reveal-text">
            I’m El-Roy Wisdom. Over the last 3 years, I’ve evolved from designing static layouts to engineering interactive realities.
          </SplitText>
          
          <div style={{ height: '40px' }}></div> {/* Spacer */}

          <SplitText className="reveal-text">
            I realized that to truly control the narrative, I needed to own the code. I bridge the gap between design sensibility and engineering logic.
          </SplitText>
          
          <div style={{ height: '40px' }}></div> {/* Spacer */}

          <SplitText className="reveal-text">
            From Fintech logistics to immersive travel apps, I build digital products that feel as good as they look.
          </SplitText>
          
          {/* STATS ROW (Keep this the same) */}
          <div className="about-stats" style={{/* ...keep your existing styles... */ display: 'flex', justifyContent: 'flex-start', gap: '60px', marginTop: '80px', paddingTop: '40px', borderTop: '1px solid #333'}}>
            {/* ...keep your stats code... */}
             <div className="stat-item" style={{display: 'flex', flexDirection: 'column'}}>
                <span className="stat-num" style={{fontSize: '3rem', fontWeight: '700', lineHeight: '1', marginBottom: '10px'}}>03+</span>
                <span className="stat-label" style={{fontSize: '0.9rem', color: '#666', textTransform: 'uppercase', letterSpacing: '1px'}}>Years Exp.</span>
            </div>
            <div className="stat-item" style={{display: 'flex', flexDirection: 'column'}}>
                <span className="stat-num" style={{fontSize: '3rem', fontWeight: '700', lineHeight: '1', marginBottom: '10px'}}>20+</span>
                <span className="stat-label" style={{fontSize: '0.9rem', color: '#666', textTransform: 'uppercase', letterSpacing: '1px'}}>Projects</span>
            </div>
            <div className="stat-item" style={{display: 'flex', flexDirection: 'column'}}>
                <span className="stat-num" style={{fontSize: '3rem', fontWeight: '700', lineHeight: '1', marginBottom: '10px'}}>Des+Dev</span>
                <span className="stat-label" style={{fontSize: '0.9rem', color: '#666', textTransform: 'uppercase', letterSpacing: '1px'}}>Hybrid</span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="services-section">
        <div className="services-header"><h2>Capabilities</h2><p>The intersection of logic and imagination.</p></div>
        <div className="service-list">
          <div className="service-item"><div className="service-name">Product Design</div><div className="service-desc">User Research, Wireframing, Prototyping</div><div className="service-number">01</div></div>
          <div className="service-item"><div className="service-name">Creative Development</div><div className="service-desc">WebGL, GSAP, React</div><div className="service-number">02</div></div>
          <div className="service-item"><div className="service-name">Motion Direction</div><div className="service-desc">Storyboarding, 2D/3D Animation</div><div className="service-number">03</div></div>
          <div className="service-item"><div className="service-name">Consultancy</div><div className="service-desc">Design Ops, Technical Feasibility</div><div className="service-number">04</div></div>
        </div>
      </section>

      {/* WORK */}
      <section className="work-section" id="work">
        <div className="work-container">
          <div className="work-item"><div className="work-card"><div className="work-image"><img src="https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=800&auto=format&fit=crop" alt="P1" /></div><div className="work-info"><h3>Lumina</h3><p>UI/UX Design</p></div></div></div>
          <div className="work-item"><div className="work-card"><div className="work-image"><img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop" alt="P2" /></div><div className="work-info"><h3>Apex</h3><p>Web Development</p></div></div></div>
          <div className="work-item"><div className="work-card"><div className="work-image"><img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop" alt="P3" /></div><div className="work-info"><h3>Vortex</h3><p>Brand Identity</p></div></div></div>
          <div className="work-item"><div className="work-card"><div className="work-image"><img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800&auto=format&fit=crop" alt="P4" /></div><div className="work-info"><h3>Zenith</h3><p>Product Design</p></div></div></div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer-section" id="footer">
        <div className="footer-content">
          <h2>Let's work together.</h2>
          <div className="footer-links">
            <a href="#">Email</a><a href="#">Instagram</a><a href="#">LinkedIn</a>
          </div>
          <p className="copyright">© 2025 El-Roy Wisdom. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}