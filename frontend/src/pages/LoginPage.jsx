import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';

/* ── tiny inline SVG icons ────────────────────────────────── */
const IconUser = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const IconLock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const IconShield = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const IconZap = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);
const IconEye = ({ off }) => off ? (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
) : (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const IconChevron = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

/* ── Pill Input ───────────────────────────────────────────── */
const PillInput = ({ type = 'text', placeholder, icon, value, onChange, disabled }) => {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      background: focused ? '#fff' : '#f8fafc',
      border: focused ? '1.5px solid rgba(59,130,246,0.55)' : '1.5px solid rgba(203,213,225,0.80)',
      borderRadius: '9999px', padding: '0 18px', height: '52px',
      boxShadow: focused ? '0 0 0 4px rgba(59,130,246,0.12), 0 2px 8px rgba(0,0,0,0.06)' : '0 1px 4px rgba(0,0,0,0.04)',
      transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
    }}>
      <span style={{ color: focused ? '#3b82f6' : '#94a3b8', flexShrink: 0, transition: 'color 0.2s' }}>{icon}</span>
      <input
        type={isPassword ? (showPass ? 'text' : 'password') : type}
        placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        disabled={disabled}
        style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#0f172a', fontFamily: 'inherit' }}
      />
      {isPassword && (
        <button type="button" onClick={() => setShowPass(p => !p)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#94a3b8', flexShrink: 0 }}>
          <IconEye off={showPass} />
        </button>
      )}
    </div>
  );
};

/* ── Left Art Panel ───────────────────────────────────────── */
const ArtPanel = () => (
  <div style={{
    flex: 1, minHeight: '100vh',
    background: 'linear-gradient(160deg, #0F172A 0%, #0f2a4a 40%, #1a3a6b 70%, #1e40af 100%)',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: '48px', position: 'relative', overflow: 'hidden',
  }}>
    {/* Glow blobs */}
    <div style={{ position:'absolute', top:'10%', right:'-15%', width:'400px', height:'400px', background:'radial-gradient(circle, rgba(59,130,246,0.20) 0%, transparent 70%)', borderRadius:'50%' }}/>
    <div style={{ position:'absolute', bottom:'15%', left:'-10%', width:'320px', height:'320px', background:'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', borderRadius:'50%' }}/>
    <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:'600px', height:'600px', background:'radial-gradient(circle, rgba(30,64,175,0.12) 0%, transparent 70%)', borderRadius:'50%', pointerEvents:'none' }}/>

    {/* SVG chart art */}
    <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.12, pointerEvents:'none' }} viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0"/>
          <stop offset="50%" stopColor="#60a5fa" stopOpacity="1"/>
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.6"/>
        </linearGradient>
      </defs>
      {[100,200,300,400,500,600].map(y => <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(148,163,184,0.3)" strokeWidth="1"/>)}
      {[0,100,200,300,400,500].map(x => <line key={x} x1={x} y1="0" x2={x} y2="700" stroke="rgba(148,163,184,0.3)" strokeWidth="1"/>)}
      <path d="M0,500 C80,480 120,420 200,380 S320,300 400,260 S520,180 600,140" stroke="url(#lg1)" strokeWidth="2.5" fill="none"/>
      <path d="M0,560 C100,530 180,480 280,430 S400,360 500,300 S580,260 600,240" stroke="rgba(99,102,241,0.6)" strokeWidth="2" fill="none"/>
      <path d="M0,620 C120,590 200,540 300,500 S420,440 520,380" stroke="rgba(167,139,250,0.4)" strokeWidth="1.5" fill="none"/>
      {[[200,380],[400,260],[540,180]].map(([cx,cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="5" fill="#3b82f6" opacity="0.9"/>
          <circle cx={cx} cy={cy} r="12" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.35"/>
        </g>
      ))}
    </svg>

    {/* Top branding */}
    <div style={{ position:'relative', zIndex:1 }}>
      <a href="/" className="alis-brand-pill" style={{
        display:'inline-flex', alignItems:'center', gap:'16px',
        padding:'10px 24px 10px 14px',
        background:'rgba(15,23,42,0.45)', backdropFilter:'blur(16px)',
        WebkitBackdropFilter:'blur(16px)', borderRadius:'9999px',
        border:'1px solid rgba(255,255,255,0.08)', marginBottom:'36px',
        position:'relative', overflow:'hidden',
        textDecoration:'none', cursor:'pointer',
        transition:'transform 0.2s, border-color 0.2s',
      }}
        onMouseEnter={e => { e.currentTarget.style.transform='scale(1.03)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.22)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.08)'; }}
      >
        <div className="alis-shimmer"/>
        {/* Logo box */}
        <div style={{ width:'42px', height:'42px', background:'rgba(255,255,255,0.08)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', zIndex:1, flexShrink:0, border:'1px solid rgba(255,255,255,0.12)', overflow:'hidden' }}>
          <img src="/ALIS_logo.png" alt="ALIS" style={{ width:'34px', height:'34px', objectFit:'contain', filter:'drop-shadow(0 0 8px rgba(59,130,246,0.6)) brightness(1.15)' }}/>
        </div>
        <div style={{ display:'flex', flexDirection:'column', position:'relative', zIndex:1 }}>
          <span style={{ fontSize:'20px', fontWeight:900, color:'#ffffff', letterSpacing:'0.08em', lineHeight:1, fontFamily:"'Inter',sans-serif" }}>ALIS</span>
          <span style={{ fontSize:'9px', fontWeight:800, color:'rgba(96,165,250,0.85)', letterSpacing:'0.18em', textTransform:'uppercase', marginTop:'3px', lineHeight:1.2 }}>AADHAAR INTELLIGENCE</span>
        </div>
      </a>

      <h2 style={{ fontSize:'36px', fontWeight:800, color:'#f1f5f9', lineHeight:1.2, letterSpacing:'-0.03em', marginBottom:'16px', maxWidth:'320px' }}>
        India's Aadhaar Lifecycle Intelligence Platform.
      </h2>
      <p style={{ fontSize:'15px', color:'rgba(148,163,184,0.80)', lineHeight:1.7, maxWidth:'300px' }}>
        AI-powered governance for 1.3 billion citizens — fraud detection, demand forecasting, and lifecycle analytics in one platform.
      </p>
    </div>

    {/* Glassmorphic stat cards */}
    <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', gap:'14px' }}>
      {[
        { emoji:'📊', label:'Records Analysed', value:'4.8M+', change:'+100%' },
        { emoji:'🗺️', label:'Districts Monitored', value:'700+', change:'All-India' },
        { emoji:'⚡', label:'Avg. Processing', value:'18 min', change:'−60%' },
      ].map(stat => (
        <div key={stat.label} style={{
          display:'flex', alignItems:'center', gap:'14px',
          background:'rgba(255,255,255,0.06)', backdropFilter:'blur(16px)',
          WebkitBackdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.10)',
          borderRadius:'14px', padding:'14px 18px',
          boxShadow:'0 4px 24px rgba(0,0,0,0.20), inset 0 1px 0 rgba(255,255,255,0.08)',
        }}>
          <div style={{ width:'34px', height:'34px', background:'rgba(59,130,246,0.18)', borderRadius:'9px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px', flexShrink:0 }}>
            {stat.emoji}
          </div>
          <div style={{ flex:1 }}>
            <p style={{ fontSize:'11px', color:'rgba(148,163,184,0.60)', margin:0, fontWeight:500, letterSpacing:'0.04em', textTransform:'uppercase' }}>{stat.label}</p>
            <p style={{ fontSize:'16px', fontWeight:700, color:'#f1f5f9', margin:'2px 0 0', letterSpacing:'-0.01em' }}>{stat.value}</p>
          </div>
          <span style={{ fontSize:'12px', fontWeight:600, color:'#4ade80' }}>{stat.change}</span>
        </div>
      ))}
    </div>
  </div>
);

/* ── Main LoginPage ───────────────────────────────────────── */
const LoginPage = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Citizen');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const ROLES = [
    { key:'Citizen', label:'Citizen', desc:'Aadhaar Services Portal' },
    { key:'Operator', label:'Operator', desc:'Enrollment Console' },
    { key:'Admin', label:'Admin', desc:'Intelligence Dashboard' },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!userId.trim()) { setError('Please enter your User ID'); return; }
    if (!password.trim()) { setError('Please enter your password'); return; }
    try {
      setIsLoading(true);
      const response = await authApi.login({ userId, password, role });
      if (response.success) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.user.role);
        localStorage.setItem('userId', response.user.userId);
        localStorage.setItem('user_id', response.user.userId);
        localStorage.setItem('userName', response.user.name);
        localStorage.setItem('isAuthenticated', 'true');
        switch (response.user.role) {
          case 'Citizen': navigate('/citizen'); break;
          case 'Operator': navigate('/operator'); break;
          case 'Admin': navigate('/admin'); break;
          default: navigate('/');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh', fontFamily:"'Inter',system-ui,-apple-system,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        @keyframes alis-spin { to { transform: rotate(360deg); } }
        @keyframes alis-shimmer { from { transform: translateX(-100%) skewX(-25deg); } to { transform: translateX(300%) skewX(-25deg); } }
        @keyframes alis-glow {
          0%,100% { box-shadow: 0 8px 32px rgba(0,0,0,0.3), 0 0 0 1.5px rgba(59,130,246,0.15); }
          50%      { box-shadow: 0 8px 48px rgba(0,0,0,0.45), 0 0 24px rgba(59,130,246,0.50); }
        }
        @keyframes alis-fadein { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        .alis-brand-pill { animation: alis-glow 4s ease-in-out infinite; }
        .alis-shimmer {
          position:absolute; top:0; left:0; width:30%; height:100%;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,0.06),transparent);
          animation: alis-shimmer 3s linear infinite; animation-delay:2s;
          pointer-events:none; z-index:0;
        }
        .alis-form-header { animation: alis-fadein 0.35s ease-out; }
        .alis-role-btn { transition: all 0.2s cubic-bezier(0.4,0,0.2,1); }
        .alis-role-btn:hover { transform: translateY(-1px); }
        .alis-submit:hover:not(:disabled) {
          transform: translateY(-1px) scale(1.01);
          box-shadow: 0 0 26px rgba(59,130,246,0.70), 0 6px 24px rgba(59,130,246,0.50), inset 0 1px 0 rgba(255,255,255,0.2) !important;
        }
        @media (max-width: 768px) { .alis-art { display: none !important; } }
      `}</style>

      {/* Left Art Panel */}
      <div className="alis-art" style={{ display:'flex', flex:'0 0 50%', maxWidth:'50%' }}>
        <ArtPanel />
      </div>

      {/* Right Form Panel */}
      <div style={{
        flex:1, background:'#F8FAFC', display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center', padding:'48px 40px',
        position:'relative', minHeight:'100vh', overflowY:'auto',
      }}>
        {/* Subtle glow top-right */}
        <div style={{ position:'absolute', top:'-60px', right:'-60px', width:'280px', height:'280px', background:'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents:'none' }}/>

        {/* UIDAI mini badge top-left — links to landing page */}
        <a href="/" style={{ position:'absolute', top:'28px', left:'28px', display:'flex', alignItems:'center', gap:'10px', textDecoration:'none', borderRadius:'12px', padding:'6px 14px 6px 6px', transition:'background 0.2s, box-shadow 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(239,246,255,0.9)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(59,130,246,0.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.boxShadow='none'; }}>
          <div style={{ width:'40px', height:'40px', background:'linear-gradient(135deg,#eff6ff,#e0e7ff)', borderRadius:'11px', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid rgba(99,102,241,0.20)', boxShadow:'0 2px 8px rgba(59,130,246,0.15)', flexShrink:0 }}>
            <img src="/ALIS_logo.png" alt="ALIS" style={{ width:'30px', height:'30px', objectFit:'contain' }}/>
          </div>
          <div>
            <div style={{ fontSize:'14px', fontWeight:800, color:'#1e40af', letterSpacing:'0.06em', lineHeight:1 }}>ALIS</div>
            <div style={{ fontSize:'10px', color:'#94a3b8', letterSpacing:'0.05em', textTransform:'uppercase', marginTop:'2px' }}>← Back to Home</div>
          </div>
        </a>

        {/* Form container */}
        <div style={{ width:'100%', maxWidth:'400px', position:'relative', zIndex:1 }}>

          {/* Header */}
          <div className="alis-form-header" style={{ textAlign:'center', marginBottom:'36px' }}>
            <h1 style={{ fontSize:'34px', fontWeight:800, color:'#0f172a', letterSpacing:'-0.03em', margin:'0 0 10px' }}>
              Welcome back
            </h1>
            <p style={{ fontSize:'16px', color:'#64748b', margin:0, lineHeight:1.5 }}>
              Access your Aadhaar governance portal
            </p>
          </div>

          <form onSubmit={handleLogin}>
            {/* Role selector pills */}
            <div style={{ marginBottom:'24px' }}>
              <label style={{ display:'block', fontSize:'13px', fontWeight:600, color:'#475569', marginBottom:'10px', letterSpacing:'0.02em' }}>
                Access Role
              </label>
              <div style={{ display:'flex', gap:'8px' }}>
                {ROLES.map(r => (
                  <button key={r.key} type="button" className="alis-role-btn"
                    onClick={() => setRole(r.key)}
                    style={{
                      flex:1, padding:'12px 8px', borderRadius:'12px', border:'none', cursor:'pointer',
                      background: role === r.key
                        ? 'linear-gradient(135deg,#1d4ed8,#3b82f6)'
                        : 'rgba(241,245,249,1)',
                      color: role === r.key ? '#fff' : '#64748b',
                      fontWeight: role === r.key ? 700 : 500,
                      fontSize:'13px', fontFamily:'inherit',
                      boxShadow: role === r.key
                        ? '0 4px 14px rgba(59,130,246,0.40)'
                        : '0 1px 3px rgba(0,0,0,0.06)',
                    }}>
                    <div style={{ fontWeight: role===r.key ? 700:600, fontSize:'14px' }}>{r.label}</div>
                    <div style={{ fontSize:'11px', opacity:0.75, marginTop:'2px' }}>{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Fields */}
            <div style={{ display:'flex', flexDirection:'column', gap:'16px', marginBottom:'20px' }}>
              <div>
                <label style={{ display:'block', fontSize:'13px', fontWeight:600, color:'#475569', marginBottom:'8px', letterSpacing:'0.02em' }}>
                  User ID
                </label>
                <PillInput placeholder="Enter your government ID" icon={<IconUser/>}
                  value={userId} onChange={setUserId} disabled={isLoading}/>
              </div>
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' }}>
                  <label style={{ fontSize:'13px', fontWeight:600, color:'#475569', letterSpacing:'0.02em' }}>Password</label>
                </div>
                <PillInput type="password" placeholder="••••••••" icon={<IconLock/>}
                  value={password} onChange={setPassword} disabled={isLoading}/>
              </div>
            </div>

            {/* Demo credentials — all 3 roles */}
            <div style={{ background:'linear-gradient(135deg,rgba(239,246,255,1),rgba(238,242,255,1))', border:'1px solid rgba(147,197,253,0.60)', borderRadius:'14px', padding:'14px 16px', marginBottom:'16px' }}>
              <p style={{ fontSize:'12px', fontWeight:700, color:'#1e40af', margin:'0 0 10px', letterSpacing:'0.04em', textTransform:'uppercase' }}>🔑 Demo Credentials</p>
              <div style={{ display:'flex', flexDirection:'column', gap:'7px' }}>
                {[
                  { role:'Citizen', id:'citizen1', pw:'citizen123', color:'#0ea5e9' },
                  { role:'Operator', id:'operator1', pw:'operator123', color:'#10b981' },
                  { role:'Admin', id:'admin', pw:'admin123', color:'#8b5cf6' },
                ].map(c => (
                  <div key={c.role} style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'12px' }}>
                    <span style={{ minWidth:'58px', fontWeight:700, color:c.color, fontSize:'11px' }}>{c.role}</span>
                    <code style={{ background:'rgba(219,234,254,0.8)', padding:'2px 7px', borderRadius:'5px', fontFamily:'monospace', color:'#1e3a8a', fontSize:'11.5px', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.id}</code>
                    <span style={{ color:'#94a3b8', fontSize:'10px' }}>/ </span>
                    <code style={{ background:'rgba(219,234,254,0.8)', padding:'2px 7px', borderRadius:'5px', fontFamily:'monospace', color:'#1e3a8a', fontSize:'11.5px' }}>{c.pw}</code>
                  </div>
                ))}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{ background:'linear-gradient(135deg,rgba(254,242,242,1),rgba(255,241,242,1))', borderLeft:'4px solid #ef4444', borderRadius:'10px', padding:'12px 16px', marginBottom:'16px' }}>
                <p style={{ color:'#b91c1c', fontSize:'13px', margin:0 }}>⚠ {error}</p>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={isLoading} className="alis-submit"
              style={{
                width:'100%', height:'52px', borderRadius:'9999px',
                background:'linear-gradient(135deg,#1d4ed8 0%,#3b82f6 60%,#60a5fa 100%)',
                border:'none', color:'#fff', fontSize:'14px', fontWeight:700,
                letterSpacing:'0.03em', cursor: isLoading ? 'not-allowed' : 'pointer',
                boxShadow:'0 0 16px rgba(59,130,246,0.50), 0 4px 18px rgba(59,130,246,0.35), inset 0 1px 0 rgba(255,255,255,0.15)',
                opacity: isLoading ? 0.75 : 1,
                display:'flex', alignItems:'center', justifyContent:'center', gap:'10px',
                transition:'transform 0.15s, box-shadow 0.2s, opacity 0.2s',
                fontFamily:'inherit',
              }}>
              {isLoading ? (
                <div style={{ width:'20px', height:'20px', border:'2.5px solid rgba(255,255,255,0.25)', borderTop:'2.5px solid #fff', borderRadius:'50%', animation:'alis-spin 0.7s linear infinite' }}/>
              ) : 'Access Dashboard →'}
            </button>
          </form>

          {/* Trust badges */}
          <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:'20px', marginTop:'28px' }}>
            {[
              { icon:<IconShield/>, label:'UIDAI Certified' },
              { icon:<IconZap/>, label:'256-bit SSL' },
            ].map(b => (
              <div key={b.label} style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:'#94a3b8', fontWeight:500 }}>
                <span style={{ color:'#3b82f6' }}>{b.icon}</span>{b.label}
              </div>
            ))}
          </div>

          {/* Footer */}
          <p style={{ textAlign:'center', marginTop:'32px', fontSize:'11px', color:'#cbd5e1', lineHeight:1.6 }}>
            © 2025 Ministry of Electronics & Information Technology, Government of India<br/>
            <span style={{ fontSize:'10px' }}>ISO 27001 Certified · National Data Center · IT Act 2000</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;