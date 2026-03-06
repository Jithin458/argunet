const AnalyticsPage = () => {
  const { addToast } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    debateResults: null,
    argumentScores: null,
    regionalBreakdown: null,
    userReputation: null,
    topArguments: null,
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        // Execute all promises concurrently. If backend returns 404 for unimplemented endpoints, catch and nullify.
        const [results, scores, regional, reputation, topArgs] = await Promise.allSettled([
          api.get('/analytics/debate-results'),
          api.get('/analytics/argument-scores'),
          api.get('/analytics/regional-debate-breakdown'),
          api.get('/analytics/user-reputation'),
          api.get('/analytics/top-arguments-per-debate')
        ]);

        setData({
          debateResults: results.status === 'fulfilled' ? results.value : [],
          argumentScores: scores.status === 'fulfilled' ? scores.value : [],
          regionalBreakdown: regional.status === 'fulfilled' ? regional.value : [],
          userReputation: reputation.status === 'fulfilled' ? reputation.value : [],
          topArguments: topArgs.status === 'fulfilled' ? topArgs.value : [],
        });
      } catch (err) {
        addToast("Error fetching some analytics data. Backend endpoints might be missing.", 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [addToast]);

  if (loading) return <Spinner />;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center">
          <BarChart2 className="w-8 h-8 mr-3 text-blue-600" /> Platform Analytics
        </h1>
        <p className="text-slate-500 mt-1">Deep insights into debates, user engagement, and voting trends.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* Debate Results Chart (Vertical Bar Chart Custom Implementation) */}
        <Card className="p-6 flex flex-col h-96">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-slate-500"/> Debate Results Overview
          </h3>
          <div className="flex-grow flex items-end justify-around gap-4 mt-auto border-b border-slate-200 pb-2 relative">
            {!data.debateResults || data.debateResults.length === 0 ? (
              <p className="text-slate-400 absolute inset-0 flex items-center justify-center">No data available</p>
            ) : (
              data.debateResults.slice(0, 5).map((d, i) => {
                const total = (d.votes_for || 0) + (d.votes_against || 0);
                const maxVal = Math.max(...data.debateResults.map(x => (x.votes_for || 0) + (x.votes_against || 0)), 1);
                const forHeight = ((d.votes_for || 0) / maxVal) * 100;
                const againstHeight = ((d.votes_against || 0) / maxVal) * 100;

                return (
                  <div key={i} className="flex flex-col items-center gap-1 w-16 group">
                    <div className="w-full flex gap-1 items-end justify-center h-48 relative">
                      {/* Tooltip */}
                      <div className="absolute -top-10 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                        For: {d.votes_for || 0} | Ag: {d.votes_against || 0}
                      </div>
                      <div className="w-1/2 bg-blue-500 rounded-t transition-all duration-1000" style={{ height: `${forHeight}%`, minHeight: '4px' }}></div>
                      <div className="w-1/2 bg-orange-400 rounded-t transition-all duration-1000" style={{ height: `${againstHeight}%`, minHeight: '4px' }}></div>
                    </div>
                    <span className="text-xs text-slate-600 text-center font-medium truncate w-full" title={d.title}>
                      ID: {d.id || d.debate_id}
                    </span>
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-center gap-6 mt-4 text-sm text-slate-600">
            <span className="flex items-center"><div className="w-3 h-3 bg-blue-500 mr-2 rounded-sm"></div> Votes For</span>
            <span className="flex items-center"><div className="w-3 h-3 bg-orange-400 mr-2 rounded-sm"></div> Votes Against</span>
          </div>
        </Card>

        {/* User Reputation Leaderboard */}
        <Card className="p-6 flex flex-col h-96">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-yellow-500"/> User Reputation Leaderboard
          </h3>
          <div className="overflow-y-auto pr-2 custom-scrollbar">
            {!data.userReputation || data.userReputation.length === 0 ? (
              <p className="text-slate-400 text-center py-10">No reputation data available</p>
            ) : (
              <div className="space-y-3">
                {data.userReputation.sort((a,b) => b.reputation - a.reputation).map((user, index) => (
                  <div key={user.id || index} className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4 ${
                      index === 0 ? 'bg-yellow-100 text-yellow-700 border border-yellow-300' :
                      index === 1 ? 'bg-slate-200 text-slate-600 border border-slate-300' :
                      index === 2 ? 'bg-orange-100 text-orange-800 border border-orange-300' :
                      'bg-white text-slate-500 border border-slate-200'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-grow">
                      <p className="font-semibold text-slate-800">{user.username || user.name || `User ${user.user_id}`}</p>
                    </div>
                    <div className="text-right">
                      <span className="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-sm font-bold">
                        {user.reputation || 0} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Regional Breakdown (Horizontal Bars) */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
            <BarChart2 className="w-5 h-5 mr-2 text-indigo-500"/> Regional Activity Breakdown
          </h3>
          <div className="space-y-5">
            {!data.regionalBreakdown || data.regionalBreakdown.length === 0 ? (
              <p className="text-slate-400 text-center py-10">No regional data available</p>
            ) : (
              data.regionalBreakdown.map((region, i) => {
                // Determine max value for width scaling
                const maxVal = Math.max(...data.regionalBreakdown.map(r => r.total_votes || r.count || 1), 1);
                const width = ((region.total_votes || region.count || 0) / maxVal) * 100;
                
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1 font-medium text-slate-700">
                      <span>{region.region || region.name || 'Unknown Region'}</span>
                      <span>{region.total_votes || region.count || 0} votes</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                      <div className="bg-indigo-500 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${width}%` }}></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Top Arguments */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-emerald-500"/> Top Ranked Arguments
          </h3>
          <div className="space-y-4">
            {!data.topArguments || data.topArguments.length === 0 ? (
              <p className="text-slate-400 text-center py-10">No top arguments data available</p>
            ) : (
              data.topArguments.slice(0, 4).map((arg, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-lg border-l-4 border-emerald-500 relative overflow-hidden group">
                  <p className="text-sm font-medium text-slate-800 line-clamp-2 pr-12">{arg.content || arg.argument}</p>
                  <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-emerald-100 to-transparent flex items-center justify-end pr-4">
                    <span className="font-bold text-emerald-700 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1"/> {arg.score || arg.upvotes || 0}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Debate ID: {arg.debate_id}</p>
                </div>
              ))
            )}
          </div>
        </Card>

      </div>
    </div>
  );
};
