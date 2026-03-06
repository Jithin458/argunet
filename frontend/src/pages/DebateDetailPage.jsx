const DebateDetailPage = ({ debateId }) => {
  const { addToast, requireUser, activeUser, navigate } = useAppContext();
  const [debate, setDebate] = useState(null);
  const [argumentsList, setArgumentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New Argument Form
  const [argContent, setArgContent] = useState('');
  const [argSide, setArgSide] = useState('FOR');
  const [submittingArg, setSubmittingArg] = useState(false);
  const [closingDebate, setClosingDebate] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch specific debate
      const debatesData = await api.get('/debates/');
      const currentDebate = debatesData.find(d => d.id === parseInt(debateId));
      if (!currentDebate) throw new Error("Debate not found");
      setDebate(currentDebate);

      // Fetch arguments (assuming /arguments/ returns all or we can filter)
      const argsData = await api.get(`/arguments/`);
      const debateArgs = argsData.filter(a => a.debate_id === parseInt(debateId));
      setArgumentsList(debateArgs);
    } catch (err) {
      addToast(err.message, 'error');
      navigate('debates');
    } finally {
      setLoading(false);
    }
  }, [debateId, addToast, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleVoteDebate = async (voteType) => {
    if (!requireUser()) return;
    try {
      await api.post('/votes/debate/', { 
        debate_id: debate.id, 
        user_id: activeUser.id,
        vote_type: voteType 
      }, activeUser.id);
      addToast(`Voted ${voteType} on debate successfully!`, 'success');
      fetchData(); // Refresh totals
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleVoteArgument = async (argumentId, isUpvote) => {
    if (!requireUser()) return;
    try {
      await api.post('/votes/argument/', { 
        argument_id: argumentId, 
        user_id: activeUser.id,
        is_upvote: isUpvote 
      }, activeUser.id);
      addToast(`Argument ${isUpvote ? 'upvoted' : 'downvoted'}!`, 'success');
      fetchData(); // Refresh scores
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddArgument = async (e) => {
    e.preventDefault();
    if (!requireUser()) return;
    if (!argContent.trim()) {
      addToast('Argument content cannot be empty', 'error');
      return;
    }

    try {
      setSubmittingArg(true);
      await api.post('/arguments/', {
        debate_id: debate.id,
        user_id: activeUser.id,
        content: argContent,
        side: argSide, // 'FOR' or 'AGAINST' based on API schema expectations
        is_pro: argSide === 'FOR' // Some APIs use boolean
      }, activeUser.id);
      
      addToast('Argument added successfully!', 'success');
      setArgContent('');
      fetchData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingArg(false);
    }
  };

  const handleCloseDebate = async () => {
    if (!requireUser()) return;
    if (!window.confirm("Are you sure you want to close this debate? Voting will be disabled.")) return;
    
    try {
      setClosingDebate(true);
      await api.put(`/debates/${debate.id}/close`, { user_id: activeUser.id }, activeUser.id);
      addToast('Debate closed successfully.', 'success');
      fetchData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setClosingDebate(false);
    }
  };

  if (loading || !debate) return <Spinner />;

  const isClosed = debate.status === 'CLOSED' || debate.is_closed;
  const argsFor = argumentsList.filter(a => a.side === 'FOR' || a.is_pro === true);
  const argsAgainst = argumentsList.filter(a => a.side === 'AGAINST' || a.is_pro === false);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <button onClick={() => navigate('debates')} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors mb-4 font-medium text-sm">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Debates
      </button>

      {/* Debate Header Card */}
      <Card className="p-8 border-t-4 border-t-blue-600">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <Badge status={isClosed ? 'CLOSED' : 'OPEN'}>{isClosed ? 'CLOSED' : 'OPEN'}</Badge>
            <span className="text-sm text-slate-400">Debate #{debate.id}</span>
          </div>
          {!isClosed && (
            <Button variant="danger" size="sm" onClick={handleCloseDebate} isLoading={closingDebate}>
              Close Debate
            </Button>
          )}
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-4">{debate.title}</h1>
        <p className="text-lg text-slate-700 mb-8 bg-slate-50 p-4 rounded-lg border border-slate-100">{debate.description}</p>

        {/* Debate Voting Action */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-center font-semibold text-slate-800 mb-6 uppercase tracking-wider text-sm">Where do you stand?</h3>
          <div className="flex justify-center gap-8">
            <div className="text-center flex flex-col items-center">
              <Button 
                variant="ghost" 
                disabled={isClosed} 
                className="w-24 h-24 rounded-full border-4 border-blue-100 hover:border-blue-500 hover:bg-blue-50 text-blue-600 flex-col gap-2 transition-all shadow-sm"
                onClick={() => handleVoteDebate('FOR')}
              >
                <ThumbsUp size={28} />
                <span className="font-bold">FOR</span>
              </Button>
              <span className="mt-3 font-bold text-2xl text-slate-800">{debate.votes_for || 0}</span>
              <span className="text-xs text-slate-500 uppercase font-semibold mt-1">Total Votes</span>
            </div>
            
            <div className="w-px bg-slate-200"></div>
            
            <div className="text-center flex flex-col items-center">
              <Button 
                variant="ghost" 
                disabled={isClosed} 
                className="w-24 h-24 rounded-full border-4 border-orange-100 hover:border-orange-500 hover:bg-orange-50 text-orange-600 flex-col gap-2 transition-all shadow-sm"
                onClick={() => handleVoteDebate('AGAINST')}
              >
                <ThumbsDown size={28} />
                <span className="font-bold">AGAINST</span>
              </Button>
              <span className="mt-3 font-bold text-2xl text-slate-800">{debate.votes_against || 0}</span>
              <span className="text-xs text-slate-500 uppercase font-semibold mt-1">Total Votes</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Add Argument Form */}
      {!isClosed && (
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-blue-500"/> Contribute to the Discussion
          </h3>
          <form onSubmit={handleAddArgument} className="flex flex-col md:flex-row gap-4">
            <select 
              className="p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-medium bg-slate-50"
              value={argSide}
              onChange={(e) => setArgSide(e.target.value)}
            >
              <option value="FOR">Argument FOR</option>
              <option value="AGAINST">Argument AGAINST</option>
            </select>
            <input 
              type="text" 
              className="flex-grow p-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              placeholder="State your argument clearly..."
              value={argContent}
              onChange={e => setArgContent(e.target.value)}
            />
            <Button type="submit" isLoading={submittingArg} className="whitespace-nowrap">
              Submit Argument
            </Button>
          </form>
        </Card>
      )}

      {/* Arguments Columns */}
      <div className="grid md:grid-cols-2 gap-8 mt-8">
        {/* FOR Arguments */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <h2 className="text-xl font-bold text-slate-800">Arguments FOR</h2>
            <Badge status="default">{argsFor.length}</Badge>
          </div>
          <div className="space-y-4">
            {argsFor.length === 0 ? (
              <p className="text-slate-400 italic px-2">No arguments for this side yet.</p>
            ) : (
              argsFor.map(arg => (
                <ArgumentCard 
                  key={arg.id} 
                  arg={arg} 
                  isClosed={isClosed} 
                  onVote={handleVoteArgument} 
                  side="FOR"
                />
              ))
            )}
          </div>
        </div>

        {/* AGAINST Arguments */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <h2 className="text-xl font-bold text-slate-800">Arguments AGAINST</h2>
            <Badge status="default">{argsAgainst.length}</Badge>
          </div>
          <div className="space-y-4">
            {argsAgainst.length === 0 ? (
              <p className="text-slate-400 italic px-2">No arguments against this side yet.</p>
            ) : (
              argsAgainst.map(arg => (
                <ArgumentCard 
                  key={arg.id} 
                  arg={arg} 
                  isClosed={isClosed} 
                  onVote={handleVoteArgument}
                  side="AGAINST"
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ArgumentCard = ({ arg, isClosed, onVote, side }) => {
  const borderColor = side === 'FOR' ? 'border-l-blue-500' : 'border-l-orange-500';
  
  return (
    <Card className={`p-4 border-l-4 ${borderColor}`}>
      <p className="text-slate-800 font-medium mb-3">{arg.content}</p>
      <div className="flex justify-between items-center text-sm">
        <span className="text-slate-500 flex items-center">
          <Activity className="w-4 h-4 mr-1 text-slate-400"/> 
          Score: <strong className="ml-1 text-slate-800">{arg.score || 0}</strong>
        </span>
        <div className="flex gap-2">
          <button 
            disabled={isClosed}
            onClick={() => onVote(arg.id, true)}
            className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-50 transition-colors"
            title="Upvote"
          >
            <ThumbsUp size={16} />
          </button>
          <button 
            disabled={isClosed}
            onClick={() => onVote(arg.id, false)}
            className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-50 transition-colors"
            title="Downvote"
          >
            <ThumbsDown size={16} />
          </button>
        </div>
      </div>
    </Card>
  );
};
