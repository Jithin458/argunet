const Card = ({ children, className = '', ...props }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

const Button = ({ children, variant = 'primary', size = 'md', isLoading, disabled, className = '', ...props }) => {
  const base = "inline-flex items-center justify-center font-medium transition-colors rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-500",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-slate-500",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  return (
    <button 
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} 
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
};

const Badge = ({ children, status }) => {
  const styles = {
    OPEN: "bg-emerald-100 text-emerald-800 border-emerald-200",
    CLOSED: "bg-red-100 text-red-800 border-red-200",
    FOR: "bg-blue-100 text-blue-800 border-blue-200",
    AGAINST: "bg-orange-100 text-orange-800 border-orange-200",
    default: "bg-slate-100 text-slate-800 border-slate-200"
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles.default}`}>
      {children}
    </span>
  );
};

const Spinner = () => (
  <div className="flex justify-center items-center p-12">
    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
  </div>
);
