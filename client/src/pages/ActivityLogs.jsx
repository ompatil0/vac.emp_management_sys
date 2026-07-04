import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { History, Search, RefreshCw } from 'lucide-react';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/activities');
      setLogs(res.data);
    } catch (error) {
      console.error('Fetch logs error:', error);
      toast.error('Failed to load system activity logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(
    (log) =>
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.user.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Activity Logs</h1>
          <p className="text-sm text-slate-500">Read-only audit trails of enterprise modifications and portal events</p>
        </div>
        <button
          onClick={fetchLogs}
          className="flex items-center justify-center space-x-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors shadow-sm focus:outline-none"
        >
          <RefreshCw className="h-4 w-4 text-slate-400" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Filter logs by Action or Username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Logs Table Card view */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="text-slate-400 font-semibold text-lg">No Activity Records Found</p>
              <p className="text-slate-500 text-sm">System has logged no matching operations yet.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Event Icon</th>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4 font-semibold">User Actor</th>
                  <th className="px-6 py-4">Action Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/55 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                        <History className="h-4 w-4" />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-700">
                      {log.user}
                    </td>
                    <td className="px-6 py-4 text-slate-800 font-medium">
                      {log.action}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
