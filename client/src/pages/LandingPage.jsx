import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, BellRing, BriefcaseBusiness, Building2,
  CalendarCheck, CheckCircle2, Clock3, HelpCircle, LineChart,
  MapPin, Navigation, ShieldCheck, Smartphone, Ticket, UsersRound,
  Sparkles, Compass, Check
} from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import Logo from '../components/Logo.jsx';

const businessTypes = [
  'Clinics', 'Hospitals', 'Restaurants', 'Banks', 'Salons',
  'Government Offices', 'Service Centers'
];

const faqs = [
  ['Is QueLess only for appointments?', 'No. Customers can book scheduled appointments or join an active live queue remotely for the same day.'],
  ['How is wait time calculated?', 'The platform multiplies people ahead by the service average duration and improves estimates dynamically using completed service history.'],
  ['Can staff add offline customers?', 'Yes. Walk-in visitors can be added by staff directly from the operational desk and managed in the same queue.']
];

export default function LandingPage() {
  const location = useLocation();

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

  return (
    <>
      <PublicNav />
      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={14} /> Next-Generation Queue Intelligence
            </span>
            <h1>QueLess</h1>
            <p className="hero-tagline">Never wait in physical lines again. Join from anywhere.</p>
            <p className="hero-text">
              QueLess transforms tedious waiting rooms into calm, virtual experiences. Browse verified businesses, secure a live token remotely, monitor queue progress in real-time, and arrive right when your turn is called.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/businesses">
                Explore Businesses <ArrowRight size={18} />
              </Link>
              <Link className="button secondary" to="/login">
                Customer Login
              </Link>
              <Link className="button ghost" to="/signup">
                Sign Up
              </Link>
            </div>
          </div>

          {/* Illustrative Product Preview Card (Sample presentation flow, no personal user data) */}
          <div className="hero-panel" aria-label="Illustrative live queue product preview">
            <div className="panel-top">
              <span>Apex Health Clinic &bull; Main Branch</span>
              <strong className="preview-live-badge"><span className="pulse-dot" /> Live Demo Flow</strong>
            </div>
            <div className="token-grid">
              <div><span>Sample Token</span><strong>#47</strong></div>
              <div><span>Now Serving</span><strong>#39</strong></div>
              <div><span>People Ahead</span><strong>7</strong></div>
              <div><span>Estimated Wait</span><strong>~35 min</strong></div>
            </div>
            <div className="progress-track"><span style={{ width: '68%' }} /></div>
            <p className="approach-note">Digital Boarding Pass &bull; Live Turn Updates</p>
          </div>
        </section>

        {/* Public Stat Highlights */}
        <section className="stats-strip" aria-label="Platform Architecture">
          <Stat value="Real-Time" label="Instant counter synchronization via MySQL" />
          <Stat value="Multi-Branch" label="Cross-branch queue load balancing" />
          <Stat value="Smart GPS" label="Accurate distance and turn estimates" />
        </section>

        {/* The Problem Section */}
        <section className="section-grid">
          <div>
            <span className="eyebrow">The Challenge</span>
            <h2>Physical queues waste precious time when waiting is invisible.</h2>
          </div>
          <div className="feature-list">
            <Feature
              icon={<Clock3 />}
              title="Blind Waiting"
              text="Customers stand in line with zero clarity on how many people are ahead or how fast the counter is moving."
            />
            <Feature
              icon={<MapPin />}
              title="Physical Congestion"
              text="Patients, banking clients, and diners are forced to crowd lobbies instead of spending time productively."
            />
            <Feature
              icon={<LineChart />}
              title="Lack of Intelligence"
              text="Traditional waiting rooms fail to leverage historical throughput data to balance branch workloads."
            />
          </div>
        </section>

        {/* How It Works Section */}
        <section className="how-section" id="how-it-works">
          <span className="eyebrow">Seamless Flow</span>
          <h2>How QueLess Works</h2>
          <div className="flow-strip" aria-label="Queue journey">
            <FlowStep icon={<Compass />} label="1. Find Branch" />
            <FlowStep icon={<Ticket />} label="2. Join Line" />
            <FlowStep icon={<LineChart />} label="3. Track Token" />
            <FlowStep icon={<Navigation />} label="4. Arrive On Time" />
            <FlowStep icon={<CheckCircle2 />} label="5. Get Served" />
          </div>
          <div className="steps">
            <Feature
              icon={<Smartphone />}
              title="Search & Compare"
              text="Explore nearby clinics, banks, salons, and offices. Compare live wait times and available service desks."
            />
            <Feature
              icon={<BadgeCheck />}
              title="Remote Token Generation"
              text="Join today's active line or book future appointments. Receive an instant digital boarding pass with validation QR."
            />
            <Feature
              icon={<ShieldCheck />}
              title="Unified Counter Management"
              text="Staff call next, complete consultations, skip absentees, and manage walk-ins from one dedicated dashboard."
            />
          </div>
        </section>

        {/* Benefits Section */}
        <section className="benefits-section">
          <div>
            <span className="eyebrow">For Customers</span>
            <h2>Arrive closer to your turn.</h2>
            <p>
              Monitor your token from your phone, see exact people ahead, receive notifications, and head over when it’s genuinely your turn.
            </p>
          </div>
          <div>
            <span className="eyebrow">For Businesses</span>
            <h2>Calm lobbies, organized counters.</h2>
            <p>
              Keep counter staff focused on serving customers while our algorithmic queue engine manages flow, walk-ins, and scheduling.
            </p>
          </div>
        </section>

        {/* Industry Strip */}
        <section className="business-strip">
          <Building2 />
          <div>
            <h2>Designed for high-traffic service environments</h2>
            <p>{businessTypes.join(' • ')}</p>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="faq-section">
          <span className="eyebrow">FAQ</span>
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            {faqs.map(([question, answer]) => (
              <article className="faq-card" key={question}>
                <HelpCircle />
                <h3>{question}</h3>
                <p>{answer}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="cta-section">
          <BriefcaseBusiness />
          <h2>Ready to streamline your queue experience?</h2>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link className="button" to="/businesses">
              Explore Businesses <ArrowRight size={18} />
            </Link>
            <Link className="button secondary" to="/signup">
              Create Free Account
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <Logo />
        <p>QueLess &bull; Modern Queue Management &amp; Service Scheduling System</p>
      </footer>
    </>
  );
}

function Stat({ value, label }) {
  return (
    <article>
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}

function FlowStep({ icon, label }) {
  return (
    <article>
      <span>{icon}</span>
      <strong>{label}</strong>
    </article>
  );
}

function Feature({ icon, title, text }) {
  return (
    <article className="feature-card">
      <span>{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}
