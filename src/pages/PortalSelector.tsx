import { useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, Landmark, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import heroImage from '../assets/hero.png';

export default function PortalSelector() {
  const navigate = useNavigate();

  return (
    <div id="s-land" className="screen active" style={{ 
      display: 'flex', 
      minHeight: '100vh', 
      flexDirection: 'column', 
      background: 'var(--canvas)', 
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Ambient Teal Glow */}
      <div className="blob" style={{ position: 'absolute', top: '-10%', right: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(14,115,130,0.09), transparent 70%)', borderRadius: '50%', filter: 'blur(60px)' }} />
      <div className="blob" style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(81,187,206,0.08), transparent 70%)', borderRadius: '50%', filter: 'blur(60px)' }} />
      
      <div className="l-media" style={{ backgroundImage: `url(${heroImage})`, opacity: 0.04, filter: 'grayscale(1) brightness(1.2)' }} />
      
      <div className="l-inner flex-1 flex flex-col" style={{ position: 'relative', zIndex: 10 }}>
        <nav className="l-nav fu fu1" style={{ borderBottom: '1px solid var(--border)', padding: '16px 20px' }}>
          <BrandLogo size={40} />
          <div className="nav-pill nav-pill-desktop">
            System Status: <span style={{ color: 'var(--success)', marginLeft: 6, fontWeight: 700 }}>● Online</span>
          </div>
        </nav>

        <div className="hero flex-1" style={{ padding: '60px 20px' }}>
          <div className="hero-left" style={{ maxWidth: 650 }}>
            <div className="hero-tag fu fu2">
              <div className="hero-dot"></div>
              <span>Zytuna Knowledge Club · Unified Console</span>
            </div>
            <h1 className="hero-h1 fu fu2" style={{ fontSize: 'clamp(40px, 7vw, 68px)', marginBottom: 20, lineHeight: 1.08 }}>
              Calm Ledger <br className="br-desktop" />
              <em>Perfected.</em>
            </h1>
            <p className="hero-p fu fu3" style={{ fontSize: 'clamp(16px, 2vw, 18px)', lineHeight: 1.6, maxWidth: 500, marginBottom: 36 }}>
              The unified digital platform for Zytuna Knowledge Club administration. Securely manage welfare loans, repayments, Sahachari aid, and inventory.
            </p>
            <div className="hero-btns fu fu3">
              <button className="btn-solid" onClick={() => navigate('/admin/login')} style={{ padding: '16px 32px', fontSize: 15, background: 'var(--teal)', color: '#fff' }}>
                Enter Admin Portal <ArrowRight size={18} />
              </button>
              <button className="btn-ghost" onClick={() => navigate('/member/login')} style={{ padding: '16px 32px', fontSize: 15, borderColor: 'var(--border2)', color: 'var(--dark)' }}>Member Access</button>
            </div>

            <div className="hero-kpi fu fu4" style={{ gap: 40, marginTop: 60 }}>
              <div className="kpi-item">
                <div className="kpi-n" style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: 'var(--dark)' }}>0%</div>
                <div className="kpi-l" style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 700 }}>Interest Rate</div>
              </div>
              <div className="kpi-divider" style={{ width: 1, height: 40, background: 'var(--border)' }} />
              <div className="kpi-item">
                <div className="kpi-n" style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: 'var(--dark)' }}>Live</div>
                <div className="kpi-l" style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 700 }}>Real-time Sync</div>
              </div>
              <div className="kpi-divider" style={{ width: 1, height: 40, background: 'var(--border)' }} />
              <div className="kpi-item">
                <div className="kpi-n" style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: 'var(--dark)' }}>SSL</div>
                <div className="kpi-l" style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 700 }}>Encrypted</div>
              </div>
            </div>
          </div>

          <div className="role-stack fu fu4" style={{ gap: 16 }}>
            <button className="rcard rt" onClick={() => navigate('/super-admin/login')} style={{ padding: '24px', background: 'var(--white)', borderColor: 'var(--border)', color: 'var(--dark)' }}>
              <div className="rc-ic t" style={{ background: 'var(--teal-pale)', color: 'var(--teal)' }}><ShieldCheck size={26} /></div>
              <div>
                <div className="rc-title" style={{ color: 'var(--dark)', fontSize: 18 }}>Super Admin</div>
                <div className="rc-desc" style={{ color: 'var(--muted)' }}>Full system oversight and settings.</div>
              </div>
              <div className="rc-arr"><ArrowRight size={18} /></div>
            </button>

            <button className="rcard rg" onClick={() => navigate('/admin/login')} style={{ padding: '24px', background: 'var(--white)', borderColor: 'var(--border)', color: 'var(--dark)' }}>
              <div className="rc-ic g" style={{ background: 'var(--green-pale)', color: 'var(--green)' }}><Landmark size={26} /></div>
              <div>
                <div className="rc-title" style={{ color: 'var(--dark)', fontSize: 18 }}>Unit Admin</div>
                <div className="rc-desc" style={{ color: 'var(--muted)' }}>Manage daily operations and members.</div>
              </div>
              <div className="rc-arr"><ArrowRight size={18} /></div>
            </button>

            <button className="rcard ra" onClick={() => navigate('/member/login')} style={{ padding: '24px', background: 'var(--white)', borderColor: 'var(--border)', color: 'var(--dark)' }}>
              <div className="rc-ic a" style={{ background: 'var(--amber-pale)', color: 'var(--amber2)' }}><GraduationCap size={26} /></div>
              <div>
                <div className="rc-title" style={{ color: 'var(--dark)', fontSize: 18 }}>Member</div>
                <div className="rc-desc" style={{ color: 'var(--muted)' }}>Self-service applications and history.</div>
              </div>
              <div className="rc-arr"><ArrowRight size={18} /></div>
            </button>
          </div>
        </div>
      </div>
      
      <div className="landing-strip" style={{ background: 'var(--bg2)', backdropFilter: 'blur(10px)', borderTop: '1px solid var(--border)', color: 'var(--muted)', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, overflow: 'hidden' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--teal)', flexShrink: 0 }} />
          <span className="marquee-text" style={{ fontSize: 12, letterSpacing: '0.01em', fontWeight: 700, whiteSpace: 'nowrap' }}>
            Loan Approvals · Sahachari Tracking · Donations · Reports · Inventory · Real-time Sync
          </span>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .hero {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
            padding-top: 40px !important;
          }
          .hero-left {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-bottom: 60px;
          }
          .hero-btns {
            justify-content: center;
          }
          .role-stack {
            width: 100%;
            max-width: 500px;
          }
          .br-desktop {
            display: none;
          }
          .nav-pill-desktop {
            display: none;
          }
          .hero-kpi {
            justify-content: center;
          }
        }
        @media (max-width: 600px) {
          .hero-btns {
            flex-direction: column;
            width: 100%;
            gap: 12px !important;
          }
          .btn-solid, .btn-ghost {
            width: 100%;
          }
          .hero-kpi {
            gap: 20px !important;
          }
          .kpi-divider {
            display: none;
          }
          .rc-desc {
            display: none;
          }
          .rcard {
            padding: 16px !important;
          }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.08; }
          50% { transform: scale(1.1); opacity: 0.12; }
        }
      `}</style>
    </div>
  );
}
