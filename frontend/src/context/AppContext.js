const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [activeUser, setActiveUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [route, setRoute] = useState({ path: 'debates', params: {} });

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const navigate = useCallback((path, params = {}) => {
    setRoute({ path, params });
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    // Initial data load
    api.get('/users/')
      .then(data => setUsers(data || []))
      .catch(err => console.error("Failed to fetch users (is backend running?):", err.message));
  }, []);

  const requireUser = useCallback((action) => {
    if (!activeUser) {
      addToast('Please select a user from the top navigation to perform this action.', 'error');
      return false;
    }
    return true;
  }, [activeUser, addToast]);

  return (
    <AppContext.Provider value={{ 
      activeUser, setActiveUser, 
      users, setUsers,
      addToast, requireUser,
      route, navigate
    }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => (
          <div key={toast.id} className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white animate-in slide-in-from-bottom-5 ${
            toast.type === 'error' ? 'bg-red-600' : 
            toast.type === 'success' ? 'bg-green-600' : 'bg-blue-600'
          }`}>
            {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
            <p className="font-medium text-sm">{toast.message}</p>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);