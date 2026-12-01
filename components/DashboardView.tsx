'use client';

import React, { useEffect, useState } from 'react';
import { AuditLogEntry } from '@/types/vendor';
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  BarChart3,
  Search,
  Filter,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
  Building2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const [history, setHistory] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'>('ALL');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error('Failed to fetch history', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Filtered entries
  const filteredEntries = history.filter(item => {
    const matchesSearch =
      item.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.runId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate Metrics
  const totalRuns = history.length;
  const approvedCount = history.filter(h => h.status === 'APPROVED').length;
  const pendingCount = history.filter(h => h.status === 'PENDING').length;
  const rejectedCount = history.filter(h => h.status === 'REJECTED').length;
  const stpRate = totalRuns > 0 ? Math.round((approvedCount / totalRuns) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Submissions</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-100">{totalRuns}</span>
            <span className="text-xs text-emerald-400 flex items-center font-medium">
              <TrendingUp className="h-3 w-3 mr-0.5" /> +100% automated
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Total vendor packages analyzed</p>
        </div>

        {/* KPI 2 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">STP Auto-Approved</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-400">{stpRate}%</span>
            <span className="text-xs text-slate-400 font-mono">({approvedCount} vendors)</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Straight-through zero-touch approvals</p>
        </div>

        {/* KPI 3 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Fraud Diverts Blocked</span>
            <div className="h-8 w-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-rose-400">{rejectedCount}</span>
            <span className="text-xs text-rose-400/80 font-medium">Critical BEC risk</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Bank name/account mismatches stopped</p>
        </div>

        {/* KPI 4 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Vendor Clarifications</span>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-amber-400">{pendingCount}</span>
            <span className="text-xs text-slate-400">Auto-notified</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">PAN/GST mismatch or missing cancelled cheque</p>
        </div>
      </div>

      {/* Audit History Log Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-indigo-400" />
              <span>Accounts Payable Onboarding Audit Trail</span>
            </h3>
            <p className="text-xs text-slate-400">
              Real-time audit log of all evaluation runs, risk scores, and compliance outcomes.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search vendor or run ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Refresh */}
            <button
              onClick={fetchHistory}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Refresh audit history"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 text-xs">
          {(['ALL', 'APPROVED', 'PENDING', 'REJECTED'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                statusFilter === tab
                  ? 'bg-slate-800 text-slate-100 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {tab === 'ALL' ? 'All Runs' : tab}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Run Identifier</th>
                <th className="py-3 px-4">Vendor Name</th>
                <th className="py-3 px-4">Scenario / Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Risk Score</th>
                <th className="py-3 px-4">Flags Triggered</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredEntries.length > 0 ? (
                filteredEntries.map(entry => (
                  <tr key={entry.runId} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4 font-mono text-[11px] text-indigo-400">
                      {entry.runId}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-200">
                      {entry.vendorName}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {entry.scenarioTag || 'Standard'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                          entry.status === 'APPROVED'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : entry.status === 'PENDING'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold">
                      <span
                        className={
                          entry.riskScore >= 60
                            ? 'text-rose-400'
                            : entry.riskScore >= 25
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }
                      >
                        {entry.riskScore}
                      </span>
                      <span className="text-slate-500 font-normal"> / 100</span>
                    </td>
                    <td className="py-3 px-4">
                      {entry.criticalFlagsCount > 0 ? (
                        <span className="text-[11px] text-rose-400 font-medium">
                          {entry.criticalFlagsCount} critical
                        </span>
                      ) : entry.warningFlagsCount > 0 ? (
                        <span className="text-[11px] text-amber-400">
                          {entry.warningFlagsCount} warnings
                        </span>
                      ) : (
                        <span className="text-[11px] text-emerald-400">0 flags (Clean)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 font-mono text-[11px]">
                      {new Date(entry.submissionDate).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No matching onboarding runs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
