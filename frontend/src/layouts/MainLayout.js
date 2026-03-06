const Navbar = () => {
  const { activeUser, setActiveUser, users, navigate, route } = useAppContext();

  return (
    <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-white cursor-pointer" onClick={() => navigate('debates')}>
              <Activity className="text-blue-400" />
              <span>Vox<span className="text-blue-400">Populi</span></span>
            </div>
            <div className="hidden md:flex space-x-1">
              <button 
                onClick={() => navigate('debates')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${route.path === 'debates' || route.path === 'debate-detail' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
              >
                Debates
              </button>
              <button 
                onClick={() => navigate('analytics')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${route.path === 'analytics' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
              >
                Analytics
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
              <Users className="w-4 h-4 text-slate-400 ml-2" />
              <select 
                className="bg-transparent text-sm text-white border-none focus:ring-0 py-1 pl-2 pr-8 cursor-pointer appearance-none outline-none"
                value={activeUser?.id || ''}
                onChange={(e) => {
                  const user = users.find(u => u.id === parseInt(e.target.value));
                  setActiveUser(user || null);
                }}
              >
                <option value="" className="text-slate-800">-- Select Active User --</option>
                {users.map(u => (
                  <option key={u.id} value={u.id} className="text-slate-800">{u.username || u.name} (ID: {u.id})</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
      
      {/* Warning Banner if no user */}
      {!activeUser && (
        <div className="bg-orange-500 text-white text-xs font-medium px-4 py-1.5 text-center flex justify-center items-center gap-2">
          <AlertCircle size={14} />
          You are viewing in read-only mode. Select a user to participate in debates and voting.
        </div>
      )}
    </nav>
  );
};