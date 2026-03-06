const DebatesPage = () => {
  const { addToast, requireUser, activeUser, navigate } = useAppContext();
  const [debates, setDebates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDebates = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.get('/debates/');
      setDebates(data || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchDebates();
  }, [fetchDebates]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!requireUser()) return;
    if (!title.trim() || !description.trim()) {
      addToast('Title and description are required', 'error');
      return;
    }

    try {
      setSubmitting(true);
      // Assuming FastAPI expects user_id in payload or via active user context
      await api.post('/debates/', { 
        title, 
        description, 
        creator_id: activeUser.id 
      }, activeUser.id);
      
      addToast('Debate created successfully!', 'success');
      setShowCreate(false);
      setTitle('');
      setDescription('');
      fetchDebates();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Active Debates</h1>
          <p className="text-slate-500 mt-1">Join the conversation on critical topics.</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? 'Cancel' : <><Plus className="w-4 h-4 mr-2" /> New Debate</>}
        </Button>
      </div>

      {showCreate && (
        <Card className="p-6 bg-slate-50 border-blue-100 shadow-inner">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Start a New Debate</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Debate Title</label>
              <input 
                type="text" 
                className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="e.g., Universal Basic Income"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description / Premise</label>
              <textarea 
                className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                rows="3"
                placeholder="Provide context for this debate..."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" isLoading={submitting}>Publish Debate</Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? <Spinner /> : (
        debates.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200 border-dashed">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-slate-900">No debates found</h3>
            <p className="text-slate-500">Be the first to start a conversation.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {debates.map(debate => (
              <Card 
                key={debate.id} 
                className="p-6 hover:shadow-md transition-shadow cursor-pointer flex flex-col h-full"
                onClick={() => navigate('debate-detail', { id: debate.id })}
              >
                <div className="flex justify-between items-start mb-3">
                  <Badge status={debate.status || (debate.is_closed ? 'CLOSED' : 'OPEN')}>
                    {debate.status || (debate.is_closed ? 'CLOSED' : 'OPEN')}
                  </Badge>
                  <div className="flex gap-3 text-sm font-medium">
                    <span className="text-blue-600 flex items-center"><ThumbsUp className="w-3 h-3 mr-1" /> {debate.votes_for || 0}</span>
                    <span className="text-orange-600 flex items-center"><ThumbsDown className="w-3 h-3 mr-1" /> {debate.votes_against || 0}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2">{debate.title}</h3>
                <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-grow">{debate.description}</p>
                
                <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-sm text-slate-500 mt-auto">
                  <span>ID: {debate.id}</span>
                  <span className="flex items-center text-blue-600 font-medium">
                    View Debate <ChevronRight className="w-4 h-4 ml-1" />
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
};