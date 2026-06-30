// src/components/LandingPage.jsx
import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  User, 
  ArrowRight, 
  Volume2, 
  ShieldCheck, 
  Users, 
  Lock, 
  Clock, 
  Bell, 
  ClipboardCheck,
  Check,
  Sparkles,
  Info,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Send,
  Building
} from 'lucide-react';
import { api } from '../backend/api';

export default function LandingPage({ onLoginSuccess, showToast }) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginTab, setLoginTab] = useState('citizen'); // 'citizen' or 'community'
  
  // Citizen authentication states
  const [citizenSubMode, setCitizenSubMode] = useState('login'); // 'login' or 'register'
  
  // Login fields
  const [loginEmailOrMobile, setLoginEmailOrMobile] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [registerName, setRegisterName] = useState('');
  const [registerAge, setRegisterAge] = useState('');
  const [registerAddress, setRegisterAddress] = useState('');
  const [registerMobile, setRegisterMobile] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPincode, setRegisterPincode] = useState('');

  // (OTP verification is now in Profile Settings, not here)

  // Community login state
  const [specialId, setSpecialId] = useState('');
  const [communityName, setCommunityName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);



  const handleCitizenRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!registerPincode.trim()) {
      setErrorMsg('Pin Code is a mandatory field.');
      return;
    }
    try {
      const result = await api.register({
        name: registerName, 
        age: registerAge, 
        address: registerAddress,
        mobile: '+91' + registerMobile, 
        email: registerEmail, 
        pincode: registerPincode,
        password: registerPassword
      });
      setSuccessMsg('Account created successfully! Please sign in below.');
      setLoginEmailOrMobile(registerEmail);
      setCitizenSubMode('login');
      // Clear fields
      setRegisterName('');
      setRegisterAge('');
      setRegisterAddress('');
      setRegisterMobile('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterPincode('');

      // Show global toast notification
      if (showToast) {
        showToast(
          `🎉 Account created for ${registerName}! A welcome email has been sent to ${registerEmail}.`,
          'success',
          7000
        );
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    }
  };


  const handleCitizenLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const response = await api.login(loginEmailOrMobile, loginPassword);
      localStorage.setItem('community_hero_jwt_token', response.token);
      if (showToast) {
        showToast(`Welcome back, ${response.user.name}! 👋`, 'success', 4000);
      }
      onLoginSuccess(response.user);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Invalid credentials.');
    }
  };

  const handleCommunityLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    if (!specialId.trim()) {
      setErrorMsg('Please enter a Special ID.');
      return;
    }

    try {
      const response = await api.loginCommunity(specialId.trim(), communityName.trim());
      localStorage.setItem('community_hero_jwt_token', response.token);
      onLoginSuccess(response.user);
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed.');
    }
  };

  useEffect(() => {
    const handleAuthMessage = async (event) => {
      if (event.origin !== window.location.origin) return;

      if (event.data && event.data.type === 'social_login_success') {
        const { provider, name, email, avatar } = event.data.payload;
        setErrorMsg('');
        setSuccessMsg('');
        try {
          const response = await api.loginSocial(provider, { name, email, avatar });
          localStorage.setItem('community_hero_jwt_token', response.token);
          onLoginSuccess(response.user);
        } catch (err) {
          setErrorMsg(err.message || `Failed to login with ${provider}.`);
        }
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, [onLoginSuccess]);

  const handleSocialLogin = (provider) => {
    setErrorMsg('');
    setSuccessMsg('');
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    window.open(
      `/mock-auth.html?provider=${provider}`,
      'SocialAuthPopup',
      `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes`
    );
  };


  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (contactName && contactEmail && contactMessage) {
      setContactSubmitted(true);
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      setTimeout(() => setContactSubmitted(false), 5000);
    }
  };

  const handleDemoLogin = () => {
    const demoUser = {
      id: 'demo_user',
      name: 'Demo Citizen',
      role: 'Demo',
      email: 'demo.citizen@communityhero.in',
      mobile: '9000000000',
      address: 'Indore City',
      pincode: '452001',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      points: 850,
      level: 4,
      reportsCount: 15,
      verificationsCount: 36,
      resolvedCount: 9
    };
    onLoginSuccess(demoUser);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-green-600 selection:text-white transition-colors duration-300">

      {/* 1. NAVBAR / HEADER */}
      <header className="sticky top-0 z-45 bg-white/95 backdrop-blur-md border-b border-slate-205">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 text-white bg-green-600 rounded-xl shadow-md shadow-green-600/20" style={{ backgroundColor: '#16a34a' }}>
              {/* Logo matching the reference image layout: Shield with people */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shield">
                <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z"/>
                <circle cx="12" cy="11" r="3" fill="currentColor" fillOpacity="0.2"/>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 leading-none">Community Hero</h1>
              <p className="text-xs font-bold text-slate-700 mt-1">Stronger Together. Better Tomorrow.</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-bold text-slate-700">
            <a href="#home" className="text-green-605 hover:text-green-700 transition-colors">Home</a>
            <a href="#about" className="hover:text-green-600 transition-colors">About Us</a>
            <a href="#works" className="hover:text-green-600 transition-colors">How It Works</a>
            <a href="#report-info" className="hover:text-green-600 transition-colors">Report</a>
            <a href="#updates" className="hover:text-green-600 transition-colors">Updates</a>
            <a href="#contact" className="hover:text-green-600 transition-colors">Contact Us</a>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center">
              <button 
                onClick={handleDemoLogin}
                className="flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-white border border-slate-400 hover:bg-slate-500 rounded-xl transition-all duration-200"
              >
                Demo
              </button>
              <span className="text-[10px] text-slate-500 font-bold mt-1">" for view only "</span>
            </div>

            <div className="flex flex-col items-center">
              <button 
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-green-700 hover:text-white border border-green-600 hover:bg-green-600 rounded-xl transition-all duration-200"
              >
                <User size={15} />
                Login
              </button>
              <span className="text-[10px] text-slate-500 font-bold mt-1">" for access "</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Hero Content */}
        <div className="lg:col-span-7 text-left space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
              Stronger Community.<br />
              <span className="text-green-600">Better Tomorrow.</span>
            </h2>
            <p className="text-base sm:text-lg text-slate-700 max-w-xl font-bold leading-relaxed">
              Community Hero is your platform to report issues, raise concerns, and help improve the places we live, work, and grow together.
            </p>
          </div>

          {/* Icon lists matching the reference image */}
          <div className="space-y-5">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
                <Volume2 size={18} className="text-green-600" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900">Raise Your Voice</h4>
                <p className="text-sm font-bold text-slate-700 mt-0.5">Report issues that matter in your community.</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
                <ShieldCheck size={18} className="text-green-600" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900">Track & Stay Informed</h4>
                <p className="text-sm font-bold text-slate-700 mt-0.5">Track your complaint status in real-time.</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
                <Users size={18} className="text-green-600" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900">Stronger Together</h4>
                <p className="text-sm font-bold text-slate-700 mt-0.5">Your voice helps build a safer, cleaner, and better community for all.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Image & Floating Card */}
        <div className="lg:col-span-5 relative w-full h-[380px] sm:h-[450px] rounded-3xl overflow-hidden shadow-xl border border-slate-200">
          <img 
            src="https://www.kluniversity.in/ce/assets/img/about/about-civil-engineering.png" 
            alt="Family in Suburb" 
            className="absolute inset-0 w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent"></div>

          {/* Floating Card exactly matching reference */}
          <div className="absolute bottom-6 right-6 left-6 bg-white border border-slate-200 p-6 rounded-2xl shadow-xl flex flex-col items-center text-center">
            <div className="w-11 h-11 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-3">
              <ClipboardCheck size={22} className="text-green-600" />
            </div>
            <h3 className="text-base font-black text-slate-900">See an issue?</h3>
            <h3 className="text-base font-black text-green-600">Report it!</h3>
            <p className="text-sm text-slate-700 mt-1 font-bold max-w-[200px]">
              Your report can make a real difference.
            </p>
            <button 
              onClick={() => setShowLoginModal(true)}
              className="mt-4 flex items-center justify-center gap-2 w-full px-6 py-3 text-base font-semibold text-white rounded-xl shadow-md bg-green-600 hover:bg-green-700 transition-colors"
              style={{ backgroundColor: '#16a34a' }}
            >
              Register Your Complaint
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 3. FOUR FEATURES ROW */}
      <section className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          <div className="flex gap-3 text-left">
            <div className="w-12 h-12 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
              <Lock size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">Secure & Confidential</h4>
              <p className="text-sm font-bold text-slate-700 mt-1">Your information is safe and protected.</p>
            </div>
          </div>

          <div className="flex gap-3 text-left">
            <div className="w-12 h-12 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
              <Clock size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">Quick & Easy</h4>
              <p className="text-sm font-bold text-slate-700 mt-1">Report issues in just a few simple steps.</p>
            </div>
          </div>

          <div className="flex gap-3 text-left">
            <div className="w-12 h-12 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
              <Bell size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">Timely Updates</h4>
              <p className="text-sm font-bold text-slate-700 mt-1">Get updates and notifications on your reported issues.</p>
            </div>
          </div>

          <div className="flex gap-3 text-left">
            <div className="w-12 h-12 shrink-0 bg-green-50 rounded-full flex items-center justify-center text-green-600 border border-green-100">
              <Users size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">Community Driven</h4>
              <p className="text-sm font-bold text-slate-700 mt-1">Together, we create a better place for everyone.</p>
            </div>
          </div>

        </div>
      </section>

      {/* 4. ABOUT US SECTION */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="text-left space-y-6">
          <span className="text-xs font-black text-green-650 uppercase tracking-widest block">About Our Mission</span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
            Empowering Citizen Co-Operation in Indore Municipal Community Board
          </h2>
          <p className="text-base text-slate-700 font-bold leading-relaxed">
            Community Hero bridges the gap between residents of Indore Municipal Community Board and local municipal inspector boards. By raising a voice, citizen comments, and verifying civic issues, we collaborate directly with municipal workforces to resolve problems in record time.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl text-center">
              <span className="block text-2xl font-black text-green-650">500+</span>
              <span className="text-xs uppercase font-black text-slate-500">XP Points Claimed</span>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl text-center">
              <span className="block text-2xl font-black text-green-655">95%</span>
              <span className="text-xs uppercase font-black text-slate-500">Resolution Rate</span>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl text-center">
              <span className="block text-2xl font-black text-green-655">2.4 Days</span>
              <span className="text-xs uppercase font-black text-slate-500">Avg Resolution</span>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-video border border-slate-200">
          <img 
            src="https://www.sunconengineers.com/wp-content/uploads/2022/10/Construction-Project-Management-Companies-900x400.jpg" 
            alt="Eco Planting Contribution" 
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 5. HOW IT WORKS SECTION */}
      <section id="works" className="bg-white border-y border-slate-200 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="space-y-3">
            <span className="text-xs font-black text-green-605 uppercase tracking-widest block">Workflow</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">How Community Hero Works</h2>
            <p className="text-sm text-slate-700 font-bold max-w-lg mx-auto leading-relaxed">
              Resolve local ward issues, support neighbors, and gain eco-rewards in four easy steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl text-left space-y-4 relative">
              <span className="absolute right-6 top-4 text-4xl font-black text-slate-200">01</span>
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center border border-green-100">
                <Volume2 size={18} />
              </div>
              <h3 className="text-base font-black text-slate-900">1. Report Issue</h3>
              <p className="text-sm text-slate-700 font-bold leading-relaxed">
                Describe the problem and select the ward location. Attach photo evidence.
              </p>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl text-left space-y-4 relative">
              <span className="absolute right-6 top-4 text-4xl font-black text-slate-200">02</span>
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center border border-green-100">
                <Users size={18} />
              </div>
              <h3 className="text-base font-black text-slate-900">2. Citizens Verify</h3>
              <p className="text-sm text-slate-700 font-bold leading-relaxed">
                Local neighbors verify the issue to prioritize it on the municipality dashboard.
              </p>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl text-left space-y-4 relative">
              <span className="absolute right-6 top-4 text-4xl font-black text-slate-200">03</span>
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center border border-green-100">
                <Clock size={18} />
              </div>
              <h3 className="text-base font-black text-slate-900">3. Track Progress</h3>
              <p className="text-sm text-slate-700 font-bold leading-relaxed">
                Monitor status changes as inspectors assign and resolve the request.
              </p>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl text-left space-y-4 relative">
              <span className="absolute right-6 top-4 text-4xl font-black text-slate-200">04</span>
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center border border-green-100">
                <Check size={18} />
              </div>
              <h3 className="text-base font-black text-slate-900">4. Claim Rewards</h3>
              <p className="text-sm text-slate-700 font-bold leading-relaxed">
                Earn points on issue resolution. Claim passes, shop coupons, and certifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. REPORT INFO SECTION */}
      <section id="report-info" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 text-left space-y-6">
            <span className="text-xs font-black text-green-605 uppercase tracking-widest block">Available Categories</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Report Civic Concerns With Automated AI Classification
            </h2>
            <p className="text-base text-slate-700 font-bold leading-relaxed">
              When reporting issues in Indore Municipal Community Board, our platform automatically analyzes your description to classify the issue and estimate priority. Report details are shared immediately with the municipal inspectors.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex gap-2.5 items-start">
                <span className="w-2 h-2 rounded-full bg-green-550 mt-1.5" style={{ backgroundColor: '#16a34a' }}></span>
                <div>
                  <h4 className="text-xs font-black text-slate-900">Road Damage</h4>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">Potholes, surface cracks, blocked roads.</p>
                </div>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="w-2 h-2 rounded-full bg-green-550 mt-1.5" style={{ backgroundColor: '#16a34a' }}></span>
                <div>
                  <h4 className="text-xs font-black text-slate-900">Street Lights</h4>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">Flickering lamps, outages, dangling wires.</p>
                </div>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="w-2 h-2 rounded-full bg-green-550 mt-1.5" style={{ backgroundColor: '#16a34a' }}></span>
                <div>
                  <h4 className="text-xs font-black text-slate-900">Water Leakages</h4>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">Pipeline bursts, drainage overflow.</p>
                </div>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="w-2 h-2 rounded-full bg-green-550 mt-1.5" style={{ backgroundColor: '#16a34a' }}></span>
                <div>
                  <h4 className="text-xs font-black text-slate-900">Garbage Accumulation</h4>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">Missed trash bins, landfill spillages.</p>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowLoginModal(true)}
              className="mt-6 flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold text-white rounded-xl shadow-md bg-green-600 hover:bg-green-700 transition-all"
              style={{ backgroundColor: '#16a34a' }}
            >
              Report Local Concern
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="lg:col-span-6 rounded-3xl overflow-hidden aspect-video border border-slate-200 shadow-md">
            <img 
              src="https://i0.wp.com/engineeringtraininginstitute.com/wp-content/uploads/2022/09/Civil-Engineering-Career-scaled.jpeg?resize=1080%2C675&ssl=1" 
              alt="Road Damage" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 7. UPDATES SECTION */}
      <section id="updates" className="bg-white border-y border-slate-200 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="space-y-3">
            <span className="text-xs font-black text-green-605 uppercase tracking-widest block">Live Updates</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Recent Resolutions</h2>
            <p className="text-sm text-slate-700 font-bold max-w-lg mx-auto leading-relaxed">
              Real-time feed showing the resolution process on reported community requests.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50/50 space-y-3">
              <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded text-[9px] font-black uppercase">Resolved</span>
              <h4 className="text-sm font-extrabold text-slate-900">Garbage cleared at Annapurna</h4>
              <p className="text-sm text-slate-750 font-bold leading-relaxed">
                Garbage truck dispatched and the road cleared. Verified resolved by 5 citizens.
              </p>
              <div className="text-xs text-slate-500 font-black flex items-center gap-1.5 pt-2">
                <Calendar size={12} />
                <span>Updated 1 day ago</span>
              </div>
            </div>

            <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50/50 space-y-3">
              <span className="px-2 py-0.5 bg-yellow-50 text-yellow-750 rounded text-[9px] font-black uppercase">In Progress</span>
              <h4 className="text-sm font-extrabold text-slate-900">Dangling wire palasia</h4>
              <p className="text-sm text-slate-750 font-bold leading-relaxed">
                Emergency repair van dispatched. Power grid sub-station notified.
              </p>
              <div className="text-xs text-slate-500 font-black flex items-center gap-1.5 pt-2">
                <Calendar size={12} />
                <span>Updated 4h ago</span>
              </div>
            </div>

            <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50/50 space-y-3">
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-black uppercase">Assigned</span>
              <h4 className="text-sm font-extrabold text-slate-900">Water pipeline burst joint</h4>
              <p className="text-sm text-slate-750 font-bold leading-relaxed">
                Plumbing contractor notified and scheduled for repair works.
              </p>
              <div className="text-xs text-slate-500 font-black flex items-center gap-1.5 pt-2">
                <Calendar size={12} />
                <span>Updated 18h ago</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CONTACT US SECTION */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Details */}
          <div className="lg:col-span-5 text-left space-y-6">
            <span className="text-xs font-black text-green-600 uppercase tracking-widest block">Contact Us</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Get In Touch With Ward 5 Representatives
            </h2>
            <p className="text-sm sm:text-base text-slate-700 font-bold leading-relaxed">
              If you have suggestions, emergency ward safety complaints, or administrative queries, reach out to Indore Municipal Corporation Ward 5 inspectors.
            </p>

            <div className="space-y-4 pt-4 text-sm font-bold text-slate-700">
              <div className="flex gap-3 items-center">
                <Building size={16} className="text-green-600 shrink-0" />
                <span>Ward Office 5, Indore Municipal Corporation, Regal Square, Indore</span>
              </div>
              <div className="flex gap-3 items-center">
                <Phone size={16} className="text-green-600 shrink-0" />
                <span>IMC Ward 5 Helpline: +91 731 254 0005</span>
              </div>
              <div className="flex gap-3 items-center">
                <Mail size={16} className="text-green-600 shrink-0" />
                <span>Email Support: ward5.indore@imc.gov.in</span>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-205 shadow-sm text-left">
            <h3 className="text-lg font-black text-slate-900 mb-4">Send a Message</h3>
            
            {contactSubmitted ? (
              <div className="p-4 bg-green-50 border border-green-150 text-green-700 text-sm font-bold rounded-2xl text-center">
                Your message has been sent successfully. We will respond within 24 hours.
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Gaurav Mishra"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g. gaurav@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Message / Inquiry</label>
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Write details of your inquiry or ward suggestion..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full px-5 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 transition-colors"
                  style={{ backgroundColor: '#16a34a' }}
                >
                  <Send size={12} />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 9. BOTTOM BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border border-slate-800">
          <div className="absolute right-0 bottom-0 top-0 w-1/2 opacity-10 hidden md:block">
            <img 
              src="https://snu.edu.in/site/assets/files/17919/dynamic-scenes-from-construction-sites-showing-teamwork-coordination-workers.1600x0.webp" 
              alt="Indore Skyline" 
              className="w-full h-full object-cover"
            />
          </div>

          <div className="text-left space-y-4 max-w-lg relative z-10">
            {/* Logo on the left inside bottom banner exactly matching reference */}
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 text-white bg-green-600 rounded-xl shadow-md">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shield">
                  <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z"/>
                </svg>
              </div>
              <span className="text-lg font-black tracking-wider">Community Hero</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">Have a complaint?</h3>
            <p className="text-base text-slate-350 leading-relaxed font-bold">
              Register your complaint today and let's work together to build a better community.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2.5 shrink-0 relative z-10 w-full md:w-auto">
            <button 
              onClick={() => setShowLoginModal(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold text-white bg-green-600 hover:bg-green-700 rounded-2xl shadow-lg shadow-green-600/20 transition-all w-full md:w-auto"
              style={{ backgroundColor: '#16a34a' }}
            >
              Get Started
              <ArrowRight size={16} />
            </button>
            <span className="text-sm font-bold text-slate-300">Be a hero. Make a change.</span>
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="bg-slate-100 border-t border-slate-200 py-8 mt-12 text-center text-sm text-slate-605 font-bold">
        <p>© 2026 Community Hero Inc. Supporting clean and safe Indore wards.</p>
      </footer>

      {/* 11. LOGIN / REGISTRATION MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
                        {/* Close Button */}
            <button 
              onClick={() => {
                setShowLoginModal(false);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-700 rounded-xl hover:bg-slate-100"
            >
              <X size={18} />
            </button>

            <div className="text-center mb-6">
              <div className="w-10 h-10 bg-green-50 text-green-655 rounded-xl flex items-center justify-center mx-auto mb-2.5" style={{ color: '#16a34a', backgroundColor: '#f0fdf4' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shield">
                  <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z"/>
                </svg>
              </div>
              <h3 className="text-lg font-black text-slate-900">Access Community Board</h3>
              <p className="text-sm text-slate-700 mt-1 font-bold">Authenticate to report issues and check statuses</p>
            </div>

            {/* Login Mode Tabs */}
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => { setLoginTab('citizen'); setErrorMsg(''); setSuccessMsg(''); }}
                className={`py-2 text-sm font-bold rounded-lg transition-all ${
                  loginTab === 'citizen' 
                    ? 'bg-white text-green-655 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                Citizen Login
              </button>
              <button
                type="button"
                onClick={() => { setLoginTab('community'); setErrorMsg(''); setSuccessMsg(''); }}
                className={`py-2 text-sm font-bold rounded-lg transition-all ${
                  loginTab === 'community' 
                    ? 'bg-white text-green-655 shadow-sm' 
                    : 'text-slate-655 hover:text-slate-800'
                }`}
              >
                Community Official
              </button>
            </div>

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-250 rounded-xl text-center text-xs font-bold text-emerald-600 flex items-center gap-1.5 justify-center">
                <Check size={14} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-250 rounded-xl text-center text-xs font-bold text-red-600 flex items-center gap-1.5 justify-center">
                <Info size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}


            {/* TAB 1: Citizen Login & Register Form */}
            {loginTab === 'citizen' && (
              <div className="space-y-4">
                {/* Citizen Sub-tabs */}
                <div className="flex gap-2 justify-center pb-2 border-b border-slate-100">
                  <button 
                    type="button" 
                    onClick={() => { setCitizenSubMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                      citizenSubMode === 'login' ? 'bg-green-50 text-green-700' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    Sign In
                  </button>
                  <button 
                    type="button" 
                    onClick={() => { setCitizenSubMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                      citizenSubMode === 'register' ? 'bg-green-50 text-green-700' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    Create Account
                  </button>
                </div>


                {citizenSubMode === 'login' ? (
                  /* CITIZEN SIGN IN */
                  <form onSubmit={handleCitizenLogin} className="space-y-4 text-left">
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Email / Mobile Number</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Garvw007@gmail.com"
                        value={loginEmailOrMobile}
                        onChange={(e) => setLoginEmailOrMobile(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        placeholder="e.g. 123456"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full px-5 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md bg-green-600 hover:bg-green-700 transition-colors"
                        style={{ backgroundColor: '#16a34a' }}
                      >
                        Sign In
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="relative my-4 flex items-center justify-center">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                      </div>
                      <span className="relative bg-white px-3 text-[10px] font-black uppercase text-slate-400">
                        Or Continue With
                      </span>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleSocialLogin('google')}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 rounded-xl transition-all duration-200"
                      >
                        {/* Google Icon SVG */}
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                          />
                          <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                          />
                          <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                            fill="#FBBC05"
                          />
                          <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                            fill="#EA4335"
                          />
                        </svg>
                        <span className="text-xs font-black text-slate-800">Google</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSocialLogin('facebook')}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 rounded-xl transition-all duration-200"
                      >
                        {/* Facebook Icon SVG */}
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#1877F2">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                        <span className="text-xs font-black text-slate-800">Facebook</span>
                      </button>
                    </div>

                    <div className="text-center pt-2">
                      <span className="text-xs text-slate-500 font-medium">Preloaded Accounts: </span>
                      <code className="text-xs bg-slate-100 p-1 rounded font-mono font-bold block mt-1 text-slate-700">
                        rahul@example.com / password123
                      </code>
                    </div>
                  </form>

                ) : (
                  /* CITIZEN CREATE ACCOUNT */
                  <form onSubmit={handleCitizenRegister} className="space-y-3.5 text-left max-h-[50vh] overflow-y-auto pr-1">
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Gaurav Vijayvargiya"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="block text-xs font-black uppercase text-slate-500 mb-1">Age</label>
                        <input
                          type="number"
                          required
                          placeholder="25"
                          value={registerAge}
                          onChange={(e) => setRegisterAge(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-black uppercase text-slate-500 mb-1">Email Address</label>
                        <input
                          type="email"
                          required
                          placeholder="e.g. gourav@example.com"
                          value={registerEmail}
                          onChange={(e) => setRegisterEmail(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Residential Address</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ward 5, Annapurna Road, Indore"
                        value={registerAddress}
                        onChange={(e) => setRegisterAddress(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Pin Code *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 452001"
                        value={registerPincode}
                        onChange={(e) => setRegisterPincode(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                      />
                    </div>

                    {/* Mobile Number — simple input, no OTP required here */}
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Mobile Number</label>
                      <div className="flex-1 flex gap-0 rounded-xl overflow-hidden border border-slate-200 focus-within:ring-1 focus-within:ring-green-500 bg-slate-50">
                        <span className="flex items-center justify-center px-3 border-r border-slate-200 text-sm font-semibold text-slate-500 bg-slate-100">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          placeholder="8770076148"
                          value={registerMobile}
                          onChange={(e) => setRegisterMobile(e.target.value.replace(/\D/g, '').substring(0, 10))}
                          className="w-full px-3.5 py-2 text-sm focus:outline-none text-slate-900 font-semibold bg-transparent"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium mt-1 flex items-center gap-1">
                        <ShieldCheck size={10} className="text-blue-400" />
                        You can verify this number later in <strong>Profile Settings</strong>.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase text-slate-500 mb-1">Create Password</label>
                      <input
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full px-5 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md bg-green-600 hover:bg-green-700 transition-colors"
                        style={{ backgroundColor: '#16a34a' }}
                      >
                        Create Account &amp; Login
                      </button>
                    </div>

                  </form>
                )}
              </div>
            )}

            {/* TAB 2: Community Login Form */}
            {loginTab === 'community' && (
              <form onSubmit={handleCommunityLogin} className="space-y-4 text-left">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl mb-4 text-xs text-amber-800 leading-relaxed font-bold">
                  <strong>Special Authorization Required:</strong> Enter a designated Community ID starting with <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold">COM-</code> (e.g. <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold">COM-HERO-ADMIN</code>) to unlock status change controllers.
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Official Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Inspector Ward 5"
                    value={communityName}
                    onChange={(e) => setCommunityName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Community Special ID</label>
                  <input
                    type="text"
                    placeholder="e.g. COM-HERO-ADMIN"
                    value={specialId}
                    onChange={(e) => setSpecialId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 font-semibold"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full px-5 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md bg-green-600 hover:bg-green-700 transition-colors"
                  style={{ backgroundColor: '#16a34a' }}
                >
                  Authenticate Official
                </button>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
