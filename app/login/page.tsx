'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { signIn, useAuth, isSupabaseConfigured } from '@/lib/auth'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Shield,
  BarChart3,
  Package,
  Sparkles,
  Zap,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Activity,
  Database,
  LineChart,
  Wallet,
  Clock,
  Star
} from 'lucide-react'

// Ultra-Premium CSS Animations
const styles = `
  /* Base Animations */
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
  }
  
  @keyframes floatReverse {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(20px); }
  }
  
  @keyframes morphShape {
    0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; transform: rotate(0deg); }
    25% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
    50% { border-radius: 50% 60% 30% 60% / 40% 30% 60% 70%; transform: rotate(180deg); }
    75% { border-radius: 40% 30% 60% 70% / 60% 70% 40% 30%; }
  }
  
  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  
  @keyframes slideInUp {
    from { opacity: 0; transform: translateY(60px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes slideInLeft {
    from { opacity: 0; transform: translateX(-60px); }
    to { opacity: 1; transform: translateX(0); }
  }
  
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.85); }
    to { opacity: 1; transform: scale(1); }
  }
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes glow {
    0%, 100% { 
      box-shadow: 0 0 30px rgba(59, 130, 246, 0.5),
                  0 0 60px rgba(59, 130, 246, 0.3),
                  0 0 90px rgba(59, 130, 246, 0.1);
    }
    50% { 
      box-shadow: 0 0 50px rgba(59, 130, 246, 0.7),
                  0 0 100px rgba(59, 130, 246, 0.4),
                  0 0 150px rgba(59, 130, 246, 0.2);
    }
  }
  
  @keyframes borderGlow {
    0%, 100% { 
      box-shadow: inset 0 0 20px rgba(59, 130, 246, 0.1),
                  0 0 20px rgba(59, 130, 246, 0.2);
    }
    50% { 
      box-shadow: inset 0 0 30px rgba(59, 130, 246, 0.2),
                  0 0 40px rgba(59, 130, 246, 0.3);
    }
  }
  
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes ripple {
    0% { transform: scale(1); opacity: 1; }
    100% { transform: scale(1.5); opacity: 0; }
  }
  
  @keyframes textGradient {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  
  @keyframes iconFloat {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    25% { transform: translateY(-5px) rotate(3deg); }
    75% { transform: translateY(5px) rotate(-3deg); }
  }
  
  @keyframes cardReveal {
    from { 
      opacity: 0; 
      transform: translateY(40px) rotateX(10deg);
    }
    to { 
      opacity: 1; 
      transform: translateY(0) rotateX(0deg);
    }
  }
  
  @keyframes lineGrow {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  
  @keyframes dotPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.2); opacity: 0.7; }
  }

  /* Animation Classes */
  .animate-float { animation: float 6s ease-in-out infinite; }
  .animate-float-reverse { animation: floatReverse 7s ease-in-out infinite; }
  .animate-morph { animation: morphShape 20s ease-in-out infinite; }
  .animate-gradient { animation: gradientShift 8s ease infinite; background-size: 200% 200%; }
  .animate-slide-up { animation: slideInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .animate-slide-left { animation: slideInLeft 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .animate-scale { animation: scaleIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .animate-fade { animation: fadeIn 0.8s ease forwards; }
  .animate-glow { animation: glow 3s ease-in-out infinite; }
  .animate-border-glow { animation: borderGlow 2s ease-in-out infinite; }
  .animate-spin-slow { animation: spin 20s linear infinite; }
  .animate-bounce { animation: bounce 2s ease-in-out infinite; }
  .animate-text-gradient { animation: textGradient 4s ease infinite; background-size: 200% 200%; }
  .animate-icon-float { animation: iconFloat 4s ease-in-out infinite; }
  .animate-card-reveal { animation: cardReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .animate-line-grow { animation: lineGrow 1s ease-out forwards; transform-origin: left; }
  .animate-dot-pulse { animation: dotPulse 2s ease-in-out infinite; }
  
  .delay-100 { animation-delay: 0.1s; }
  .delay-200 { animation-delay: 0.2s; }
  .delay-300 { animation-delay: 0.3s; }
  .delay-400 { animation-delay: 0.4s; }
  .delay-500 { animation-delay: 0.5s; }
  .delay-600 { animation-delay: 0.6s; }
  .delay-700 { animation-delay: 0.7s; }
  .delay-800 { animation-delay: 0.8s; }
  .delay-1000 { animation-delay: 1s; }
  
  /* Glass Effects */
  .glass-premium {
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    background: linear-gradient(135deg, 
      rgba(255, 255, 255, 0.1) 0%, 
      rgba(255, 255, 255, 0.05) 50%,
      rgba(255, 255, 255, 0.02) 100%
    );
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
  
  .glass-dark {
    backdrop-filter: blur(40px) saturate(150%);
    -webkit-backdrop-filter: blur(40px) saturate(150%);
    background: linear-gradient(135deg, 
      rgba(15, 23, 42, 0.9) 0%, 
      rgba(15, 23, 42, 0.95) 100%
    );
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  /* Premium Inputs */
  .input-modern {
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid rgba(148, 163, 184, 0.15);
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }
  
  .input-modern:hover {
    border-color: rgba(59, 130, 246, 0.3);
    background: rgba(15, 23, 42, 0.8);
  }
  
  .input-modern:focus {
    border-color: rgba(59, 130, 246, 0.6);
    background: rgba(15, 23, 42, 0.9);
    box-shadow: 
      0 0 0 4px rgba(59, 130, 246, 0.1),
      0 0 40px rgba(59, 130, 246, 0.1);
  }
  
  /* Premium Button */
  .btn-modern {
    position: relative;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }
  
  .btn-modern::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transform: translateX(-100%);
  }
  
  .btn-modern:hover::before {
    animation: shimmer 0.8s ease;
  }
  
  .btn-modern:hover {
    transform: translateY(-3px);
    box-shadow: 
      0 20px 40px -10px rgba(59, 130, 246, 0.5),
      0 0 20px rgba(59, 130, 246, 0.3);
  }
  
  .btn-modern:active {
    transform: translateY(-1px);
  }
  
  /* Feature Cards */
  .feature-card-modern {
    position: relative;
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }
  
  .feature-card-modern::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, transparent 50%);
    border-radius: inherit;
    opacity: 0;
    transition: opacity 0.4s ease;
  }
  
  .feature-card-modern:hover::before {
    opacity: 1;
  }
  
  .feature-card-modern:hover {
    transform: translateY(-8px) scale(1.02);
    border-color: rgba(59, 130, 246, 0.3);
    box-shadow: 
      0 25px 50px -12px rgba(0, 0, 0, 0.4),
      0 0 30px rgba(59, 130, 246, 0.1);
  }
  
  .feature-card-modern:hover .feature-icon-modern {
    transform: scale(1.1) rotate(5deg);
    box-shadow: 0 15px 30px -5px currentColor;
  }
  
  /* Text Gradients */
  .text-gradient-blue {
    background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #2563eb 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .text-gradient-multi {
    background: linear-gradient(135deg, #60a5fa 0%, #a78bfa 33%, #f472b6 66%, #fb923c 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: textGradient 6s ease infinite;
    background-size: 300% 300%;
  }
  
  /* Glow Effects */
  .glow-blue {
    box-shadow: 0 0 40px rgba(59, 130, 246, 0.4);
  }
  
  .glow-purple {
    box-shadow: 0 0 40px rgba(139, 92, 246, 0.4);
  }
  
  /* Grid Pattern */
  .grid-pattern {
    background-image: 
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 50px 50px;
  }
  
  /* Radial Glow */
  .radial-glow-blue {
    background: radial-gradient(ellipse at center, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
  }
  
  .radial-glow-purple {
    background: radial-gradient(ellipse at center, rgba(139, 92, 246, 0.1) 0%, transparent 70%);
  }
`;

// Animated Background Shapes
const BackgroundShapes = () => (
  <>
    {/* Primary floating orb */}
    <div
      className="absolute w-[600px] h-[600px] animate-morph animate-float opacity-40"
      style={{
        top: '-15%',
        left: '-10%',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.4) 0%, rgba(37, 99, 235, 0.2) 100%)',
        filter: 'blur(60px)',
      }}
    />

    {/* Secondary orb */}
    <div
      className="absolute w-[500px] h-[500px] animate-morph animate-float-reverse opacity-30"
      style={{
        bottom: '10%',
        right: '-15%',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.4) 0%, rgba(109, 40, 217, 0.2) 100%)',
        filter: 'blur(60px)',
        animationDelay: '3s',
      }}
    />

    {/* Accent orb */}
    <div
      className="absolute w-[400px] h-[400px] animate-morph opacity-20"
      style={{
        top: '40%',
        left: '30%',
        background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.3) 0%, rgba(219, 39, 119, 0.1) 100%)',
        filter: 'blur(50px)',
        animationDelay: '6s',
      }}
    />

    {/* Small accent */}
    <div
      className="absolute w-[300px] h-[300px] animate-float opacity-25"
      style={{
        bottom: '30%',
        left: '50%',
        background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.3) 0%, rgba(22, 163, 74, 0.1) 100%)',
        filter: 'blur(40px)',
        animationDelay: '9s',
      }}
    />
  </>
);

// Animated Stats
const AnimatedStat = ({
  value,
  label,
  icon: Icon,
  delay = 0
}: {
  value: string;
  label: string;
  icon: any;
  delay?: number;
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`text-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
    >
      <div className="flex items-center justify-center mb-2">
        <Icon className="w-5 h-5 text-blue-400 mr-2" />
        <span className="text-2xl font-bold text-white">{value}</span>
      </div>
      <p className="text-xs text-slate-400 font-medium">{label}</p>
    </div>
  );
};

// Feature Card Component
const FeatureCard = ({
  icon: Icon,
  title,
  desc,
  gradient,
  delay
}: {
  icon: any;
  title: string;
  desc: string;
  gradient: string;
  delay: string;
}) => (
  <div
    className="feature-card-modern glass-premium rounded-2xl p-5 opacity-0 animate-slide-up"
    style={{ animationDelay: delay, animationFillMode: 'forwards' }}
  >
    <div
      className={`feature-icon-modern w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 transition-all duration-500`}
      style={{ boxShadow: '0 10px 30px -10px rgba(59, 130, 246, 0.5)' }}
    >
      <Icon className="text-white" size={22} />
    </div>
    <h3 className="text-white font-bold mb-1">{title}</h3>
    <p className="text-slate-400 text-sm">{desc}</p>
  </div>
);

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [focusedInput, setFocusedInput] = useState<string | null>(null)
  const router = useRouter()
  const { user, profile, loading: authLoading, error: authError } = useAuth()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (authLoading || loading) return
    if (user && !profile) return

    if (user && profile) {
      if ((profile as any).must_set_password === true) {
        router.replace('/set-password')
      } else {
        router.replace('/dashboard')
      }
    }
  }, [user, profile, authLoading, loading, router])

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <style>{styles}</style>
        <div className="max-w-md w-full glass-dark rounded-3xl p-8 text-center animate-scale">
          <div className="w-20 h-20 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="text-red-400" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Configuration Required</h1>
          <p className="text-slate-400">Supabase is not configured. Please check your .env.local file.</p>
        </div>
      </div>
    )
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <style>{styles}</style>
        <div className="max-w-md w-full glass-dark rounded-3xl p-8 text-center animate-scale">
          <div className="w-20 h-20 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="text-red-400" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Authentication Error</h1>
          <p className="text-slate-400 mb-8">{authError}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all"
          >
            Reload Page
          </button>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { error: signInError } = await signIn(email, password)

      if (signInError) {
        setError(signInError.message)
        setLoading(false)
      } else {
        setLoading(false)
      }
    } catch (err: any) {
      setError(err.message || 'Login failed')
      setLoading(false)
    }
  }

  const features = [
    {
      icon: LineChart,
      title: 'Smart Analytics',
      desc: 'Real-time business insights',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Package,
      title: 'Inventory Pro',
      desc: 'Automated stock control',
      gradient: 'from-violet-500 to-purple-500'
    },
    {
      icon: Wallet,
      title: 'Finance Hub',
      desc: 'Complete financial suite',
      gradient: 'from-emerald-500 to-teal-500'
    },
    {
      icon: TrendingUp,
      title: 'Sales Engine',
      desc: 'Boost your revenue',
      gradient: 'from-orange-500 to-amber-500'
    },
  ]

  return (
    <div className="min-h-screen flex overflow-hidden relative bg-slate-950">
      <style>{styles}</style>

      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[58%] relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950" />

        {/* Grid Pattern */}
        <div className="absolute inset-0 grid-pattern" />

        {/* Radial Glows */}
        <div className="absolute top-0 left-0 w-full h-full radial-glow-blue" />
        <div className="absolute bottom-0 right-0 w-full h-full radial-glow-purple" />

        {/* Animated Shapes */}
        <BackgroundShapes />

        {/* Decorative Lines */}
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
        <div className="absolute top-3/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">

          {/* Logo */}
          <div className={`${mounted ? 'animate-slide-left' : 'opacity-0'}`}>
            <div className="flex items-center gap-4 group cursor-pointer">
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-blue-500 rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity" />
                {/* Logo box */}
                <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-xl animate-glow">
                  <span className="text-2xl font-black text-white">P</span>
                </div>
                {/* Status dot */}
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 animate-dot-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">ParWahFin</h1>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                  <p className="text-blue-300/80 text-sm font-medium">Enterprise ERP Platform</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <div className="my-auto space-y-10">
            {/* Badge */}
            <div
              className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-full glass-premium ${mounted ? 'animate-slide-up' : 'opacity-0'}`}
            >
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </div>
              <span className="text-white/90 text-sm font-semibold">Trusted by 500+ Businesses</span>
              <span className="px-2.5 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-bold rounded-full">NEW</span>
            </div>

            {/* Main Heading */}
            <div className={`space-y-6 ${mounted ? 'animate-slide-up delay-100' : 'opacity-0'}`} style={{ animationFillMode: 'forwards' }}>
              <h2 className="text-5xl xl:text-7xl font-black text-white leading-[1.1]">
                Supercharge
                <br />
                <span className="text-gradient-multi">Your Business</span>
              </h2>

              <p className="text-lg text-slate-400 max-w-lg leading-relaxed">
                The all-in-one ERP solution that transforms how you manage
                orders, inventory, finances, and analytics.
              </p>

              {/* Key highlights */}
              <div className="flex flex-wrap gap-4 pt-2">
                {[
                  { icon: CheckCircle2, text: 'Real-time Sync' },
                  { icon: Shield, text: 'Bank-grade Security' },
                  { icon: Zap, text: 'Lightning Fast' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
                    <item.icon className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm text-white/80 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <FeatureCard
                  key={index}
                  icon={feature.icon}
                  title={feature.title}
                  desc={feature.desc}
                  gradient={feature.gradient}
                  delay={`${0.3 + index * 0.1}s`}
                />
              ))}
            </div>
          </div>

          {/* Stats Footer */}
          <div className={`glass-premium rounded-2xl p-6 ${mounted ? 'animate-fade delay-700' : 'opacity-0'}`} style={{ animationFillMode: 'forwards' }}>
            <div className="flex items-center justify-between">
              <AnimatedStat value="10K+" label="Orders/Month" icon={Activity} delay={800} />
              <div className="w-px h-12 bg-white/10" />
              <AnimatedStat value="99.9%" label="Uptime" icon={Clock} delay={1000} />
              <div className="w-px h-12 bg-white/10" />
              <AnimatedStat value="50+" label="Integrations" icon={Database} delay={1200} />
              <div className="w-px h-12 bg-white/10" />
              <AnimatedStat value="24/7" label="Support" icon={Sparkles} delay={1400} />
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-[42%] flex items-center justify-center relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-slate-900" />

        {/* Subtle gradient overlay */}
        <div className="absolute top-0 right-0 w-full h-1/2 bg-gradient-to-b from-blue-500/5 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-violet-500/5 to-transparent" />

        {/* Grid */}
        <div className="absolute inset-0 grid-pattern opacity-30" />

        <div className={`relative z-10 w-full max-w-[400px] px-6 sm:px-8 ${mounted ? 'animate-card-reveal delay-200' : 'opacity-0'}`} style={{ animationFillMode: 'forwards' }}>

          {/* Mobile Logo */}
          <div className="lg:hidden mb-10 text-center">
            <div className="inline-flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg glow-blue">
                <span className="text-xl font-black text-white">P</span>
              </div>
              <div className="text-left">
                <h1 className="text-lg font-black text-white">ParWahFin</h1>
                <p className="text-slate-400 text-xs">Enterprise ERP</p>
              </div>
            </div>
          </div>

          {/* Login Card */}
          <div className="relative">
            {/* Card glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-[28px] blur-xl opacity-50" />

            <div className="relative glass-dark rounded-3xl p-8 sm:p-10 animate-border-glow">
              {/* Header */}
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-5">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-dot-pulse" />
                  <span className="text-blue-300 text-xs font-semibold uppercase tracking-wider">Secure Login</span>
                </div>
                <h2 className="text-3xl font-black text-white mb-2">
                  Welcome back
                </h2>
                <p className="text-slate-400">
                  Enter your credentials to continue
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300 ${focusedInput === 'email' ? 'text-blue-400' : 'text-slate-500'}`}>
                      <Mail size={18} />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocusedInput('email')}
                      onBlur={() => setFocusedInput(null)}
                      required
                      disabled={loading}
                      placeholder="you@company.com"
                      className="w-full pl-12 pr-4 py-4 input-modern rounded-xl text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2.5">
                    Password
                  </label>
                  <div className="relative">
                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300 ${focusedInput === 'password' ? 'text-blue-400' : 'text-slate-500'}`}>
                      <Lock size={18} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedInput('password')}
                      onBlur={() => setFocusedInput(null)}
                      required
                      disabled={loading}
                      placeholder="••••••••••"
                      className="w-full pl-12 pr-14 py-4 input-modern rounded-xl text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-blue-400 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Options */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-5 h-5 border-2 border-slate-600 rounded peer-checked:bg-blue-500 peer-checked:border-blue-500 transition-all group-hover:border-blue-500/50" />
                      <svg className="absolute top-1 left-1 w-3 h-3 text-white opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-sm text-slate-400 group-hover:text-slate-300">Remember me</span>
                  </label>
                  <button type="button" className="text-sm text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                    Forgot password?
                  </button>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl animate-scale">
                    <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="text-red-300 font-semibold text-sm">Sign in failed</p>
                      <p className="text-red-400/80 text-sm">{error}</p>
                    </div>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-modern w-full py-4 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 text-white rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
                  style={{ backgroundSize: '200% 100%' }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700/50" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 bg-slate-900 text-slate-500 text-sm flex items-center gap-2">
                    <Shield size={14} className="text-emerald-500" />
                    Secured by SSL
                  </span>
                </div>
              </div>

              {/* Security Badges */}
              <div className="flex items-center justify-center gap-6">
                {[
                  { icon: Shield, label: '256-bit', color: 'text-emerald-400' },
                  { icon: Lock, label: 'Encrypted', color: 'text-blue-400' },
                  { icon: BarChart3, label: 'Monitored', color: 'text-violet-400' },
                ].map((badge, i) => (
                  <div key={i} className="flex items-center gap-2 text-slate-500 hover:text-slate-400 transition-colors cursor-default">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-center justify-center">
                      <badge.icon size={14} className={badge.color} />
                    </div>
                    <span className="text-xs font-medium">{badge.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-slate-600 text-sm mt-8">
            © 2024 ParWahFin. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
