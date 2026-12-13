import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarCheck,
  Clock3,
  Compass,
  GitBranch,
  Layers,
  MapPin,
  Navigation,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Ticket,
  Timer,
  Zap
} from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import Logo from '../components/Logo.jsx';

const valuePillars = [
  {
    icon: <Clock3 size={20} />,
    title: 'No physical waiting',
    text: 'Check in remotely from home, the office, or en route instead of sitting in crowded waiting rooms.'
  },
  {
    icon: <Smartphone size={20} />,
    title: 'Real-time queue tracking',
    text: 'Follow currently serving tokens, exact people ahead, and live progress from any browser.'
  },
  {
    icon: <CalendarCheck size={20} />,
    title: 'Smart appointment booking',
    text: 'Reserve specific time slots for upcoming visits alongside same-day virtual queue check-ins.'
  },
  {
    icon: <GitBranch size={20} />,
    title: 'Multi-branch support',
    text: 'Compare congestion across nearby sibling locations and switch to a faster branch effortlessly.'
  },
  {
    icon: <Timer size={20} />,
    title: 'Better time management',
    text: 'Arrive just before your turn is called with dynamic waiting estimates powered by real throughput.'
  }
];

const howItWorksSteps = [
  {
    step: '01',
    icon: <Compass size={20} />,
    title: 'Explore Businesses',
    text: 'Search verified clinics, banks, salons, and service desks by category, proximity, and live queue load.'
  },
  {
    step: '02',
    icon: <Ticket size={20} />,
    title: 'Join a Queue or Book an Appointment',
    text: 'Pick a service and claim an instant digital token for today or reserve a scheduled time slot.'
  },
  {
    step: '03',
    icon: <BellRing size={20} />,
    title: 'Track Your Token in Real Time',
    text: 'Watch the active counter advance, check people ahead, and keep your digital boarding pass ready.'
  },
  {
    step: '04',
    icon: <Navigation size={20} />,
    title: 'Arrive When Your Turn Is Near',
    text: 'Use turn-by-turn branch directions and walk straight to the counter right as your token is called.'
  }
];

const coreCapabilities = [
  {
    icon: <Layers size={20} />,
    title: 'Live Queue Management',
    text: 'Unified virtual and walk-in queues synchronized across customer portals, staff desks, and lobby displays.'
  },
  {
    icon: <CalendarCheck size={20} />,
    title: 'Smart Appointment Booking',
    text: 'Date and time slot scheduling backed by MySQL persistence, duplicate checks, and instant confirmation.'
  },
  {
    icon: <Ticket size={20} />,
    title: 'Real-Time Token Tracking',
    text: 'Shareable digital boarding passes with QR gate verification, live counter state, and one-tap cancellation.'
  },
  {
    icon: <Building2 size={20} />,
    title: 'Multi-Branch Management',
    text: 'Branch-level coordinates, service catalogs, and smart recommendations when one location gets busy.'
  },
  {
    icon: <SlidersHorizontal size={20} />,
    title: 'Staff Queue Controls',
    text: 'Call Next, Complete, Skip, Re-queue, Pause Queue, and walk-in registration with strict state guardrails.'
  },
  {
    icon: <Timer size={20} />,
    title: 'Waiting-Time Estimation',
    text: 'Dynamic turnaround estimates combining people ahead with historical service completion speeds.'
  }
];

const businessSectors = [
  'Clinics',
  'Hospitals',
  'Banks',
  'Salons & Wellness',
  'Restaurants',
  'Government Offices',
  'Service Centers'
];

export default function LandingPage() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    if (location.state?.scrollTo) {
      const el = document.getElementById(location.state.scrollTo);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    } else if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location]);

  useEffect(() => {
    const sections = mainRef.current?.querySelectorAll('.reveal-section');
    if (!sections?.length) return;

    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((s) => s.classList.add('is-visible'));
      mainRef.current?.querySelector('.value-illustration-card')?.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    sections.forEach((s) => observer.observe(s));

    const illustration = mainRef.current?.querySelector('.value-illustration-card');
    let illustrationObserver;
    if (illustration) {
      if (typeof IntersectionObserver === 'undefined') {
        illustration.classList.add('is-visible');
      } else {
        illustrationObserver = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            illustrationObserver.disconnect();
          }
        }, { threshold: 0.35 });
        illustrationObserver.observe(illustration);
      }
    }

    return () => {
      observer.disconnect();
      illustrationObserver?.disconnect();
    };
  }, []);

  return (
    <>
      <PublicNav variant="landing" />
      <main className="landing-main page-transition-in" ref={mainRef}>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow">DIGITAL QUEUE MANAGEMENT</span>
            <h1 className="hero-title-motion" aria-label="Your time matters, not the Queue.">
              <span aria-hidden="true">
                <span className="hero-heading-first"><span className="editorial-serif">Your time</span> matters</span>
                <span className="hero-phrase"><span className="hero-not-the">not the</span><span className="hero-initial-the">the</span><span className="editorial-strike hero-queue-word">Queue</span>.</span>
              </span>
            </h1>
            <p className="hero-text">
              QueLess replaces crowded waiting rooms with calm, predictable digital check-ins. Explore verified local businesses, join active queues or reserve appointments remotely, and arrive right when your counter is ready.
            </p>
            <div className="hero-actions">
              <Link className="button hero-btn-primary" to="/businesses">
                <span>Explore Businesses</span>
                <ArrowRight size={18} />
              </Link>
              <Link className="button secondary hero-btn-secondary" to="/signup">
                Get Started
              </Link>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <span className="hero-trust-icon trust-icon-live"><Zap size={16} /></span>
                <span>Live Counter Synchronization</span>
              </span>
              <span className="hero-trust-item">
                <span className="hero-trust-icon trust-icon-branch"><MapPin size={16} /></span>
                <span>Branch Wait Comparison</span>
              </span>
              <span className="hero-trust-item">
                <span className="hero-trust-icon trust-icon-portal"><ShieldCheck size={16} /></span>
                <span>Role-Separated Portals</span>
              </span>
            </div>
          </div>
          <div className="hero-illustration-wrap">
            <img
              className="hero-illustration"
              src={`${import.meta.env.BASE_URL}assets/queless-queue-clay-illustration.webp`}
              alt="An impatient woman checks her smartwatch as several people wait in a green-barrier queue behind her."
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </section>

        {/* Value Proposition Section */}
        <section className="landing-section reveal-section is-visible">
          <div className="landing-section-inner value-prop-grid">
            <div className="value-prop-copy">
              <span className="eyebrow">Why QueLess</span>
              <h2>Waiting rooms shouldn&apos;t dictate <span className="editorial-serif">your schedule.</span></h2>
              <p>
                Whether visiting a clinic, bank, salon, or public service center, blind waiting wastes hours every week. QueLess gives both visitors and staff clear visibility from check-in to completion.
              </p>

              <div className="value-illustration-card" aria-hidden="true">
                <svg viewBox="0 0 360 150" width="100%" height="150" fill="none">
                  <g className="flow-step flow-step-one">
                  <rect x="8" y="16" width="96" height="118" rx="14" fill="#101E19" stroke="#344B3E" strokeWidth="1.5" />
                  <circle cx="56" cy="52" r="16" fill="#203C31" stroke="#A6B89A" strokeWidth="1.5" />
                  <path d="M56 44V52L62 56" stroke="#A6B89A" strokeWidth="2" strokeLinecap="round" />
                  <rect x="26" y="84" width="60" height="8" rx="4" fill="#456454" />
                  <rect x="34" y="102" width="44" height="6" rx="3" fill="#344B3E" />
                  </g>

                  <g className="flow-connector flow-connector-one">
                    <path d="M114 75H142" stroke="#A6B89A" strokeWidth="2" strokeDasharray="4 4" />
                    <circle cx="128" cy="75" r="4" fill="#A6B89A" />
                  </g>

                  <g className="flow-step flow-step-two">
                  <rect x="148" y="16" width="104" height="118" rx="14" fill="#101E19" stroke="#A6B89A" strokeWidth="1.5" />
                  <text x="200" y="54" textAnchor="middle" fill="#D9D0B8" fontSize="11" fontFamily="Inter, sans-serif">TOKEN</text>
                  <text x="200" y="84" textAnchor="middle" fill="#F5F0E6" fontSize="26" fontWeight="800" fontFamily="Manrope, sans-serif">#47</text>
                  <rect x="168" y="102" width="64" height="8" rx="4" fill="#A6B89A" />
                  </g>

                  <g className="flow-connector flow-connector-two">
                    <path d="M262 75H286" stroke="#A6B89A" strokeWidth="2" strokeDasharray="4 4" />
                  </g>

                  <g className="flow-step flow-step-three">
                  <rect x="290" y="34" width="62" height="82" rx="14" fill="#101E19" stroke="#344B3E" strokeWidth="1.5" />
                  <path d="M312 75L319 82L332 67" stroke="#A6B89A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </svg>
                <p className="value-illustration-caption">
                  Join remotely, follow live counter updates, and walk in only when your turn approaches.
                </p>
              </div>
            </div>

            <div className="value-pillars-list">
              {valuePillars.map((pillar) => (
                <article className="value-pillar-row" key={pillar.title}>
                  <div className="value-pillar-icon">{pillar.icon}</div>
                  <div>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works — 4 Steps */}
        <section className="landing-section how-section-bg reveal-section" id="how-it-works">
          <div className="landing-section-inner">
            <div className="section-intro">
              <span className="eyebrow">How It Works</span>
              <h2>Four calm steps from <span className="editorial-serif">discovery</span> to service.</h2>
              <p>Designed to feel effortless for first-time visitors while giving businesses precise counter control.</p>
            </div>

            <div className="how-steps-grid">
              {howItWorksSteps.map((item) => (
                <article className="how-step-card" key={item.step}>
                  <div className="how-step-top">
                    <span className="how-step-num">Step {item.step}</span>
                    <span className="how-step-icon">{item.icon}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Core Features Section */}
        <section className="landing-section reveal-section">
          <div className="landing-section-inner">
            <div className="section-intro">
              <span className="eyebrow">Platform Capabilities</span>
              <h2>Built for modern customer &amp; staff operations.</h2>
              <p>Every workflow is backed by structured token ordering, real database persistence, and live state updates.</p>
            </div>

            <div className="capabilities-grid">
              {coreCapabilities.map((item) => (
                <article className="capability-card" key={item.title}>
                  <div className="capability-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>

            <div className="sectors-band" aria-label="Supported industries">
              <span className="sectors-band-label">Trusted Across High-Traffic Environments</span>
              <div className="sectors-band-items">
                {businessSectors.map((sector) => (
                  <span className="sector-pill" key={sector}>{sector}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="cta-editorial-section reveal-section">
          <div className="cta-editorial-card">
            <span className="eyebrow">Get Started Today</span>
            <h2>Ready to leave physical <span className="editorial-serif">queues</span> behind?</h2>
            <p>
              Browse nearby service locations, generate your first live digital token, or onboard your counter team in minutes.
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link className="button hero-btn-primary" to="/businesses">
                <span>Explore Businesses</span>
                <ArrowRight size={18} />
              </Link>
              <Link className="button secondary hero-btn-secondary" to="/signup">
                Create Free Account
              </Link>
              <Link className="button ghost hero-btn-secondary" to="/staff/login">
                Staff Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Multi-Column Footer */}
      <footer className="site-footer-grid-wrap landing-footer">
        <div className="site-footer-columns">
          <div className="footer-brand-col">
            <Logo />
            <p>
              Intelligent virtual queueing and appointment orchestration designed for calmer lobbies and respectful time management.
            </p>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/businesses">Explore Businesses</Link></li>
              <li><Link to="/" state={{ scrollTo: 'how-it-works' }}>How It Works</Link></li>
              <li><Link to="/about">About Platform</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Customers</h4>
            <ul>
              <li><Link to="/login">Customer Login</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/businesses">Join Live Queue</Link></li>
              <li><Link to="/businesses">Book Appointment</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Staff &amp; Contact</h4>
            <ul>
              <li><Link to="/staff/login">Staff Login</Link></li>
              <li><Link to="/staff/signup">Register Business</Link></li>
              <li className="footer-contact-line">support@queless.app</li>
              <li className="footer-contact-line">Mon–Sat &bull; 8:00 AM – 8:00 PM</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <span>&copy; {new Date().getFullYear()} QueLess Queue Intelligence.</span>
          <span>Forest Editorial Design &bull; React, Express &amp; MySQL</span>
        </div>
      </footer>
    </>
  );
}
