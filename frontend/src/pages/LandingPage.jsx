import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Real-time Monitoring",
      description: "Live tracking of Aadhaar lifecycle metrics across 50,000+ centers"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "Predictive Analytics",
      description: "AI-powered demand forecasting and resource optimization"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      title: "Secure & Compliant",
      description: "ISO 27001 certified with end-to-end encryption"
    }
  ];

  const stats = [
    { value: "1.3B+", label: "Aadhaar Enrollments" },
    { value: "30M+", label: "Annual Updates" },
    { value: "500M+", label: "Monthly Authentications" },
    { value: "99.9%", label: "System Uptime" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-indigo-900/20 transition-all duration-700">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 glass-card border-b border-white/10 dark:border-gray-800/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-blue-500 rounded-xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse-glow"></div>
                <div className="relative w-12 h-12 bg-gradient-to-br from-indigo-700 to-blue-600 rounded-xl flex items-center justify-center shadow-2xl">
                  <span className="text-white font-bold text-xl">ALIS</span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Aadhaar Lifecycle Intelligence System
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Government of India • Digital India Initiative</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="btn-grad group relative overflow-hidden"
            >
              <span className="relative z-10">Access Portal</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Animated badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-indigo-500/10 backdrop-blur-sm border border-blue-500/20 dark:border-blue-400/20 mb-8 animate-fade-in">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">National Digital Infrastructure</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-8 animate-slide-up">
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                Transforming Aadhaar
              </span>
              <br />
              <span className="bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                Governance Through Intelligence
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 max-w-4xl mx-auto mb-12 animate-fade-in animation-delay-300">
              A national-scale analytics platform that brings unprecedented transparency and
              predictive intelligence to India's largest digital identity ecosystem.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 animate-slide-up animation-delay-500">
              <button
                onClick={() => navigate('/login')}
                className="btn-grad group relative overflow-hidden px-12 py-4 text-lg"
              >
                <span className="relative z-10">Launch Dashboard</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
              <button className="btn-outline px-12 py-4 text-lg group">
                <span className="relative z-10">View Case Studies</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="animated-card text-center group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {stat.label}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-24 bg-gradient-to-b from-white/50 to-transparent dark:from-gray-900/50 dark:to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                Enterprise-Grade Analytics
              </span>
              <br />
              <span className="text-3xl md:text-4xl text-gray-600 dark:text-gray-400">
                for National Scale Operations
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {features.map((feature, index) => (
              <div
                key={index}
                className="animated-card group animate-slide-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30 rounded-2xl flex items-center justify-center mb-6 text-indigo-600 dark:text-indigo-400">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Challenge Scale */}
          <div className="animated-card animate-fade-in animation-delay-300">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              The Challenge of Scale
            </h3>
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                  With over <span className="font-semibold text-indigo-600 dark:text-indigo-400">1.3 billion enrollments</span>,
                  Aadhaar represents the world's most complex digital identity system. Each identity undergoes
                  multiple lifecycle stages—creating petabytes of operational data that require intelligent
                  management for optimal citizen service delivery.
                </p>
                <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                  ALIS transforms reactive administration into <span className="font-semibold text-blue-600 dark:text-blue-400">predictive governance</span>
                  through real-time analytics, machine learning, and automated resource allocation.
                </p>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Enrollment Centers", value: "50,000+", color: "from-blue-500 to-cyan-500" },
                  { label: "Daily Transactions", value: "85M+", color: "from-indigo-500 to-purple-500" },
                  { label: "Fraud Prevention", value: "99.97%", color: "from-green-500 to-emerald-500" },
                  { label: "System Accuracy", value: "99.99%", color: "from-amber-500 to-orange-500" }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-white to-gray-50 dark:from-gray-800 dark:to-gray-900/50 border border-gray-200 dark:border-gray-700">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">{item.label}</span>
                    <span className={`text-xl font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-block mb-8">
              <div className="text-5xl md:text-7xl font-bold mb-4">
                <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  Ready to Transform?
                </span>
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Experience the future of digital governance with our intelligent analytics platform.
              </p>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="btn-grad px-16 py-5 text-xl group relative overflow-hidden"
            >
              <span className="relative z-10">Access ALIS Portal</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-gradient-to-b from-transparent to-gray-100/50 dark:to-gray-900/50 border-t border-gray-200/50 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-700 to-blue-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">ALIS</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Aadhaar Lifecycle Intelligence System</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Government of India Initiative</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-500 max-w-md">
                Transforming digital governance through predictive analytics and intelligent resource management.
              </p>
            </div>

            <div className="text-center md:text-right">
              <div className="flex space-x-4 mb-4">
                <a href="#" className="text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Terms of Service
                </a>
                <a href="#" className="text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Documentation
                </a>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                © 2025 Ministry of Electronics and Information Technology • Secure • Transparent • Intelligent
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;