const StatCard = ({ title, value, subtitle, trend, icon: Icon, loading = false }) => {
  const isPositive = trend >= 0;
  
  // Color schemes based on context
  const getColorScheme = () => {
    if (title.includes('Stress') || title.includes('Gap')) {
      return {
        gradient: 'from-red-500 to-orange-500',
        darkGradient: 'from-red-600 to-orange-600',
        bg: 'bg-gradient-to-br from-red-50 to-orange-50',
        darkBg: 'dark:from-red-900/20 dark:to-orange-900/20',
        iconBg: 'bg-red-100 dark:bg-red-900/30',
        iconColor: 'text-red-600 dark:text-red-400',
        progress: 'bg-gradient-to-r from-red-500 to-orange-500',
        trendColor: isPositive ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
      };
    } else if (title.includes('Performance') || title.includes('Score')) {
      return {
        gradient: 'from-green-500 to-emerald-500',
        darkGradient: 'from-green-600 to-emerald-600',
        bg: 'bg-gradient-to-br from-green-50 to-emerald-50',
        darkBg: 'dark:from-green-900/20 dark:to-emerald-900/20',
        iconBg: 'bg-green-100 dark:bg-green-900/30',
        iconColor: 'text-green-600 dark:text-green-400',
        progress: 'bg-gradient-to-r from-green-500 to-emerald-500',
        trendColor: isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
      };
    } else if (title.includes('Demand') || title.includes('Growth')) {
      return {
        gradient: 'from-blue-500 to-cyan-500',
        darkGradient: 'from-blue-600 to-cyan-600',
        bg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
        darkBg: 'dark:from-blue-900/20 dark:to-cyan-900/20',
        iconBg: 'bg-blue-100 dark:bg-blue-900/30',
        iconColor: 'text-blue-600 dark:text-blue-400',
        progress: 'bg-gradient-to-r from-blue-500 to-cyan-500',
        trendColor: isPositive ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400'
      };
    } else {
      return {
        gradient: 'from-indigo-500 to-purple-500',
        darkGradient: 'from-indigo-600 to-purple-600',
        bg: 'bg-gradient-to-br from-indigo-50 to-purple-50',
        darkBg: 'dark:from-indigo-900/20 dark:to-purple-900/20',
        iconBg: 'bg-indigo-100 dark:bg-indigo-900/30',
        iconColor: 'text-indigo-600 dark:text-indigo-400',
        progress: 'bg-gradient-to-r from-indigo-500 to-purple-500',
        trendColor: isPositive ? 'text-indigo-600 dark:text-indigo-400' : 'text-red-600 dark:text-red-400'
      };
    }
  };

  const colors = getColorScheme();

  // Skeleton loader
  if (loading) {
    return (
      <div className="animated-card">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 shimmer"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32 shimmer"></div>
          </div>
          <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl shimmer"></div>
        </div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-40 shimmer"></div>
      </div>
    );
  }

  return (
    <div className={`animated-card ${colors.bg} ${colors.darkBg} relative group overflow-hidden`}>
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent dark:from-gray-800/30 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      {/* Floating particles */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10">
        <div className="absolute top-4 left-4 w-2 h-2 bg-current rounded-full animate-pulse"></div>
        <div className="absolute bottom-4 right-4 w-1 h-1 bg-current rounded-full animate-pulse delay-300"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 tracking-wide">
              {title}
            </h3>
            <div className="flex items-baseline space-x-3">
              <p className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                {value}
              </p>
              {trend !== undefined && (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 backdrop-blur-sm ${colors.trendColor}`}>
                  {isPositive ? (
                    <>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                      <span>+{Math.abs(trend)}%</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                      <span>-{Math.abs(trend)}%</span>
                    </>
                  )}
                </span>
              )}
            </div>
          </div>
          
          {/* Icon */}
          <div className={`${colors.iconBg} w-12 h-12 rounded-xl flex items-center justify-center shadow-lg`}>
            {Icon ? (
              <Icon className={`w-6 h-6 ${colors.iconColor}`} />
            ) : (
              <svg className={`w-6 h-6 ${colors.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            )}
          </div>
        </div>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            {subtitle}
          </p>
        )}

        {/* Progress bar for metrics */}
        {(title.includes('Stress') || title.includes('Score') || title.includes('Gap') || title.includes('Index')) && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500 dark:text-gray-400">Low</span>
              <span className="text-gray-500 dark:text-gray-400">High</span>
            </div>
            <div className="relative">
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${colors.progress} rounded-full transition-all duration-1000 ease-out`}
                  style={{ 
                    width: `${Math.min(100, parseFloat(value.replace('%', '')) || 0)}%`,
                    backgroundSize: '200% 200%',
                    animation: 'gradient-x 3s ease infinite'
                  }}
                ></div>
              </div>
              {/* Value indicator */}
              <div 
                className="absolute top-1/2 transform -translate-y-1/2 w-4 h-4 bg-white dark:bg-gray-900 border-2 border-current rounded-full shadow-lg"
                style={{ 
                  left: `${Math.min(100, parseFloat(value.replace('%', '')) || 0)}%`,
                  marginLeft: '-8px',
                  borderColor: 'currentColor',
                  color: parseFloat(value.replace('%', '')) > 75 ? '#ef4444' : 
                         parseFloat(value.replace('%', '')) > 50 ? '#f59e0b' : 
                         '#10b981'
                }}
              ></div>
            </div>
          </div>
        )}

        {/* Animated border on hover */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>
    </div>
  );
};

export default StatCard;