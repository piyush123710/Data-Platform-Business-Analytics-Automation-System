import React, { useState, useEffect } from 'react';
import { 
  Database, Activity, Server, Cpu, Users, Shield, Terminal, Play, 
  CheckCircle2, AlertTriangle, RefreshCw, Search, Code, Lock, 
  FileText, Sparkles, ArrowUpRight, BarChart3, Settings, Zap, Layers,
  ChevronRight, HardDrive, Key, Globe, Eye, Download, Send
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, CartesianGrid, Legend 
} from 'recharts';
import { 
  POSTGRES_TABLES, ETL_PIPELINES, REST_ENDPOINTS, 
  PLATFORM_USERS, CHART_DATA_REVENUE, CHART_DATA_PERFORMANCE,
  TableSchema, EtlPipeline, ApiEndpoint, PlatformUser 
} from './data/platformData';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'database' | 'etl' | 'api' | 'analytics' | 'rbac' | 'ai'>('overview');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Database SQL Studio State
  const [selectedTable, setSelectedTable] = useState<TableSchema>(POSTGRES_TABLES[0]);
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT id, event_type, properties, created_at FROM analytics_events WHERE status = \'active\' LIMIT 10;');
  const [sqlResult, setSqlResult] = useState<any>(null);
  const [isExecutingSql, setIsExecutingSql] = useState<boolean>(false);

  // ETL Pipeline State
  const [pipelines, setPipelines] = useState<EtlPipeline[]>(ETL_PIPELINES);
  const [runningPipelineId, setRunningPipelineId] = useState<string | null>(null);

  // API Tester State
  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpoint>(REST_ENDPOINTS[0]);
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [isTestingApi, setIsTestingApi] = useState<boolean>(false);

  // AI Assistant State
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiMode, setAiMode] = useState<'sql' | 'anomaly' | 'summary'>('sql');
  const [aiOutput, setAiOutput] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Health check state
  const [backendHealth, setBackendHealth] = useState<any>(null);

  useEffect(() => {
    // Check backend health on mount
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setBackendHealth(data))
      .catch(() => setBackendHealth({ status: 'connected (simulated)' }));
  }, []);

  const handleExecuteSql = async () => {
    setIsExecutingSql(true);
    try {
      const res = await fetch('/api/sql/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlQuery })
      });
      const data = await res.json();
      setSqlResult(data);
    } catch (err) {
      setSqlResult({ success: false, error: 'Failed to execute query against PostgreSQL warehouse.' });
    } finally {
      setIsExecutingSql(false);
    }
  };

  const handleRunEtl = async (id: string) => {
    setRunningPipelineId(id);
    try {
      const res = await fetch('/api/etl/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pipelineId: id })
      });
      const data = await res.json();
      if (data.success) {
        setPipelines(prev => prev.map(p => p.id === id ? { ...p, lastRun: 'Just now', status: 'active', recordsProcessed: p.recordsProcessed + 120 } : p));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRunningPipelineId(null);
    }
  };

  const handleTestApi = () => {
    setIsTestingApi(true);
    setTimeout(() => {
      setApiResponse({
        statusCode: 200,
        latencyMs: Math.floor(Math.random() * 30) + 12,
        timestamp: new Date().toISOString(),
        headers: {
          'content-type': 'application/json',
          'x-ratelimit-remaining': '994',
          'x-powered-by': 'Django/5.1.2 PostgreSQL'
        },
        body: selectedEndpoint.sampleResponse
      });
      setIsTestingApi(false);
    }, 300);
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAiLoading(true);
    setAiOutput('');
    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, mode: aiMode })
      });
      const data = await res.json();
      if (data.error) {
        setAiOutput(`Error: ${data.error}\n${data.details || ''}`);
      } else {
        setAiOutput(data.result);
      }
    } catch (err: any) {
      setAiOutput(`Network error communicating with AI assistant: ${err.message}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans antialiased`}>
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight flex items-center gap-2">
              DataPulse
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-medium">v2.4 Enterprise</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Django & PostgreSQL Data Platform & Business Analytics</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden xl:flex items-center gap-1 text-sm font-medium">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'database', label: 'PostgreSQL Studio', icon: Database },
            { id: 'etl', label: 'ETL Pipelines', icon: Layers },
            { id: 'api', label: 'REST APIs (15+)', icon: Code },
            { id: 'analytics', label: 'Metabase BI', icon: Globe },
            { id: 'rbac', label: 'RBAC & Users', icon: Shield },
            { id: 'ai', label: 'Gemini AI Assistant', icon: Sparkles }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>DB: 50,000+ records</span>
          </div>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sparkles className="w-5 h-5 text-amber-400" /> : <Layers className="w-5 h-5 text-slate-700" />}
          </button>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-slate-800">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-semibold text-sm">
              PN
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-semibold">Piyush Nagbansi</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Superuser Admin</div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Nav Bar */}
      <div className="xl:hidden flex overflow-x-auto gap-2 p-3 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'database', label: 'PostgreSQL' },
          { id: 'etl', label: 'ETL Pipelines' },
          { id: 'api', label: 'REST APIs' },
          { id: 'analytics', label: 'Metabase' },
          { id: 'rbac', label: 'RBAC' },
          { id: 'ai', label: 'Gemini AI' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              activeTab === tab.id ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content Viewport */}
      <main className="max-w-7xl mx-auto p-6 space-y-8">
        
        {/* ================= 1. OVERVIEW DASHBOARD ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-slate-900 to-violet-950 p-8 text-white shadow-xl border border-indigo-500/20">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-400 via-transparent to-transparent"></div>
              <div className="max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-mono">
                  <Zap className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Django Data Platform & Analytics Automation System</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  High-Performance Data Warehouse & ETL Automation
                </h1>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  Managing normalized PostgreSQL schemas, 15+ authenticated REST APIs, automated Python ETL pipelines reducing processing time by 40%, and real-time executive dashboards.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button 
                    onClick={() => setActiveTab('database')}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/30 flex items-center gap-2"
                  >
                    <Database className="w-4 h-4" />
                    <span>Explore PostgreSQL Schema</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('etl')}
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/25 text-white font-medium text-sm transition-colors border border-white/20 flex items-center gap-2"
                  >
                    <Layers className="w-4 h-4" />
                    <span>View ETL Pipelines</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { title: 'Monthly Recurring Revenue', value: '$142,850', change: '+12.4%', sub: 'Target: $150,000', icon: BarChart3, color: 'text-emerald-500' },
                { title: 'Active Platform Users', value: '12,450', change: '+8.2%', sub: '200+ Enterprise seats', icon: Users, color: 'text-indigo-500' },
                { title: 'ETL Pipeline Success', value: '99.8%', change: '+0.4%', sub: '5 automated pipelines', icon: CheckCircle2, color: 'text-emerald-500' },
                { title: 'Query Latency (P99)', value: '24ms', change: '-18ms', sub: 'Optimized PostgreSQL indexes', icon: Zap, color: 'text-amber-500' }
              ].map((metric, idx) => {
                const Icon = metric.icon;
                return (
                  <div key={idx} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider">{metric.title}</span>
                      <Icon className={`w-5 h-5 ${metric.color}`} />
                    </div>
                    <div className="text-3xl font-bold font-mono tracking-tight">{metric.value}</div>
                    <div className="flex items-center justify-between mt-3 text-xs">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{metric.change} vs last month</span>
                      <span className="text-slate-400">{metric.sub}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Revenue Growth Chart */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold">Revenue & Annual Run Rate Growth</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Tracked via automated Stripe & Salesforce ingestion pipelines</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block"></span> MRR ($)
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={CHART_DATA_REVENUE} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }} 
                      />
                      <Area type="monotone" dataKey="mrr" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorMrr)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* System & Warehouse Telemetry */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold mb-1">Infrastructure Health</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Django backend & PostgreSQL status</p>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex items-center gap-3">
                        <Server className="w-5 h-5 text-indigo-500" />
                        <div>
                          <div className="text-sm font-semibold">Django Core API</div>
                          <div className="text-xs text-slate-500">v5.1.2 • Python 3.12</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-600 font-mono">Online</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex items-center gap-3">
                        <Database className="w-5 h-5 text-violet-500" />
                        <div>
                          <div className="text-sm font-semibold">PostgreSQL Warehouse</div>
                          <div className="text-xs text-slate-500">12 Normalized Tables</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-600 font-mono">Pooled</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex items-center gap-3">
                        <Cpu className="w-5 h-5 text-blue-500" />
                        <div>
                          <div className="text-sm font-semibold">Celery Workers</div>
                          <div className="text-xs text-slate-500">4 Active ETL Threads</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-600 font-mono">Active</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveTab('ai')}
                  className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition-opacity"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask Gemini AI Data Assistant</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. POSTGRESQL & SCHEMA STUDIO ================= */}
        {activeTab === 'database' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">PostgreSQL & Supabase Schema Studio</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">12+ normalized tables, primary/foreign keys, indexing, and SQL query playground.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold">
                  PostgreSQL 16.2 Enterprise
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Table List Sidebar */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 py-2">Warehouse Tables</div>
                {POSTGRES_TABLES.map((table, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedTable(table)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                      selectedTable.name === table.name
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Database className="w-4 h-4 shrink-0" />
                      <span className="truncate font-mono text-xs">{table.name}</span>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${selectedTable.name === table.name ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                      {table.rowCount.split(',')[0]}k
                    </span>
                  </button>
                ))}
              </div>

              {/* Table Schema & Details Viewer */}
              <div className="lg:col-span-3 space-y-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                      <h2 className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">{selectedTable.name}</h2>
                      <p className="text-xs text-slate-500">Category: {selectedTable.category} • Total Rows: {selectedTable.rowCount} • Size: {selectedTable.sizeMb}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        Indexes: {selectedTable.indexes.join(', ')}
                      </span>
                    </div>
                  </div>

                  {/* Columns Definition Table */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3">Column Definitions & Types</h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase font-mono">
                          <tr>
                            <th className="p-3">Column Name</th>
                            <th className="p-3">Data Type</th>
                            <th className="p-3">Nullable</th>
                            <th className="p-3">Description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                          {selectedTable.columns.map((col, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                              <td className="p-3 font-semibold text-indigo-600 dark:text-indigo-400">
                                {col.name} {col.isPrimaryKey && <span className="ml-1 px-1.5 py-0.5 text-[9px] bg-violet-500/10 text-violet-600 rounded">PK</span>}
                              </td>
                              <td className="p-3 text-emerald-600 dark:text-emerald-400">{col.type}</td>
                              <td className="p-3">{col.nullable ? 'YES' : 'NO'}</td>
                              <td className="p-3 font-sans text-slate-500 dark:text-slate-400">{col.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Sample Rows Preview */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3">Sample Data Preview (Top 3 Records)</h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase">
                          <tr>
                            {Object.keys(selectedTable.sampleRows[0] || {}).map((k, i) => (
                              <th key={i} className="p-3">{k}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {selectedTable.sampleRows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                              {Object.values(row).map((val, vIdx) => (
                                <td key={vIdx} className="p-3 truncate max-w-xs">
                                  {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* SQL Query Playground */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold">SQL Query Studio & Optimizer</h3>
                      <p className="text-xs text-slate-500">Run optimized queries against PostgreSQL warehouse</p>
                    </div>
                    <button
                      onClick={handleExecuteSql}
                      disabled={isExecutingSql}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isExecutingSql ? 'Executing...' : 'Run Query'}</span>
                    </button>
                  </div>

                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs">
                    <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400">
                      <span>PostgreSQL Console (Read-Only Sandbox)</span>
                      <span>utf-8</span>
                    </div>
                    <textarea
                      value={sqlQuery}
                      onChange={e => setSqlQuery(e.target.value)}
                      className="w-full h-28 bg-transparent p-4 text-emerald-400 focus:outline-none resize-none font-mono"
                      placeholder="SELECT * FROM analytics_events WHERE..."
                    ></textarea>
                  </div>

                  {/* SQL Results */}
                  {sqlResult && (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                        <span>Status: <strong className="text-emerald-500">SUCCESS</strong></span>
                        <span>Execution Time: {sqlResult.executionTimeMs}ms • Rows: {sqlResult.rowCount || sqlResult.affectedRows}</span>
                      </div>

                      {sqlResult.rows && (
                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs">
                          <table className="w-full text-left">
                            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              <tr>
                                {sqlResult.columns.map((c: string, i: number) => (
                                  <th key={i} className="p-2.5">{c}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                              {sqlResult.rows.map((row: any[], rIdx: number) => (
                                <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                  {row.map((cell: any, cIdx: number) => (
                                    <td key={cIdx} className="p-2.5">{String(cell)}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {sqlResult.message && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-mono">
                          {sqlResult.message}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. AUTOMATED ETL PIPELINES ================= */}
        {activeTab === 'etl' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Automated ETL Pipelines</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">5+ automated data ingestion pipelines reducing manual processing time by 40%.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-semibold">
                  Celery Broker: Active (4 Workers)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pipelines list */}
              <div className="lg:col-span-2 space-y-4">
                {pipelines.map(pipe => (
                  <div key={pipe.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-bold">{pipe.name}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase ${
                            pipe.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                          }`}>
                            {pipe.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">Source: <span className="font-mono">{pipe.source}</span> → Dest: <span className="font-mono">{pipe.destination}</span></p>
                      </div>

                      <button
                        onClick={() => handleRunEtl(pipe.id)}
                        disabled={runningPipelineId === pipe.id}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm shrink-0"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${runningPipelineId === pipe.id ? 'animate-spin' : ''}`} />
                        <span>{runningPipelineId === pipe.id ? 'Running...' : 'Trigger Run'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs font-mono">
                      <div>
                        <div className="text-slate-400 text-[10px]">SCHEDULE</div>
                        <div className="font-semibold">{pipe.schedule}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[10px]">SUCCESS RATE</div>
                        <div className="font-semibold text-emerald-600">{pipe.successRate}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[10px]">RECORDS PROCESSED</div>
                        <div className="font-semibold">{pipe.recordsProcessed.toLocaleString()}</div>
                      </div>
                    </div>

                    {/* Step Timeline */}
                    <div>
                      <div className="text-xs font-semibold text-slate-400 mb-2">TRANSFORMATION STEPS</div>
                      <div className="flex flex-wrap items-center gap-2">
                        {pipe.steps.map((step, sIdx) => (
                          <div key={sIdx} className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                              {sIdx + 1}. {step}
                            </span>
                            {sIdx < pipe.steps.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* ETL Stats & Architecture */}
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <h3 className="text-base font-bold">ETL Automation Highlights</h3>
                  
                  <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>40% Reduction</strong> in manual processing time through automated webhook ingestion and validation scripts.
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>Idempotent Upserts</strong> preventing duplicate records across Salesforce and Stripe ledger syncs.
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>Automated Alerting</strong> via Celery retry queues and Slack webhook notifications on anomaly detection.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 to-slate-900 text-white border border-indigo-500/30 space-y-4">
                  <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs">
                    <Zap className="w-4 h-4" />
                    <span>Real-Time Stream Engine</span>
                  </div>
                  <h4 className="text-lg font-bold">Streaming Ingestion Queue</h4>
                  <p className="text-xs text-slate-300">
                    Ingesting up to 2,500 events/sec via Kafka and Redis broker into PostgreSQL partitioned tables.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 4. REST API ENDPOINTS ================= */}
        {activeTab === 'api' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">REST API Endpoints Explorer & Tester</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">15+ Django REST framework endpoints with JWT/OAuth authentication.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold">
                  Bearer Token Active
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Endpoint List */}
              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3">Available Endpoints</div>
                {REST_ENDPOINTS.map((ep, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedEndpoint(ep)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      selectedEndpoint.path === ep.path
                        ? 'bg-indigo-600/10 border-indigo-500 dark:bg-indigo-950/40 text-slate-900 dark:text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        ep.method === 'GET' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'
                      }`}>
                        {ep.method}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{ep.rateLimit}</span>
                    </div>
                    <div className="font-mono text-xs font-semibold truncate">{ep.path}</div>
                    <div className="text-[11px] text-slate-500 truncate mt-1">{ep.description}</div>
                  </button>
                ))}
              </div>

              {/* API Tester Console */}
              <div className="lg:col-span-2 space-y-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                          selectedEndpoint.method === 'GET' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'
                        }`}>
                          {selectedEndpoint.method}
                        </span>
                        <h2 className="text-base font-bold font-mono">{selectedEndpoint.path}</h2>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{selectedEndpoint.description}</p>
                    </div>

                    <button
                      onClick={handleTestApi}
                      disabled={isTestingApi}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
                    >
                      <Send className={`w-3.5 h-3.5 ${isTestingApi ? 'animate-bounce' : ''}`} />
                      <span>{isTestingApi ? 'Sending...' : 'Send Request'}</span>
                    </button>
                  </div>

                  {/* Request Headers & Auth */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase">Request Headers & Auth</h3>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 font-mono text-xs space-y-1 text-slate-600 dark:text-slate-300">
                      <div>Authorization: Bearer <span className="text-indigo-600 dark:text-indigo-400">eyJhbGciOiJIUzI1NiIs...</span></div>
                      <div>Content-Type: application/json</div>
                      <div>X-Platform-Client: DataPulse-React-v2</div>
                    </div>
                  </div>

                  {/* Response Console */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-400 uppercase">Response Output</h3>
                      {apiResponse && (
                        <div className="flex items-center gap-3 text-xs font-mono">
                          <span className="text-emerald-500 font-semibold">{apiResponse.statusCode} OK</span>
                          <span className="text-slate-400">{apiResponse.latencyMs}ms</span>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs">
                      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400 text-[10px] flex items-center justify-between">
                        <span>JSON Response Body</span>
                        <span>application/json</span>
                      </div>
                      <pre className="p-4 overflow-x-auto text-emerald-400 max-h-72">
                        {apiResponse ? JSON.stringify(apiResponse.body, null, 2) : '// Click "Send Request" to test endpoint response'}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 5. METABASE & BUSINESS ANALYTICS ================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Metabase & Business Analytics Dashboards</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">10+ KPIs, automated business reports, and anomaly detection tracking performance.</p>
              </div>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium text-xs flex items-center gap-2 shadow-sm hover:bg-indigo-500">
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV Report</span>
                </button>
              </div>
            </div>

            {/* Analytics Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* API Throughput & Latency */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div>
                  <h3 className="text-base font-bold">API Request Throughput & Latency</h3>
                  <p className="text-xs text-slate-500">Hourly request volume vs P99 latency</p>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={CHART_DATA_PERFORMANCE} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                      <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }} />
                      <Bar dataKey="throughput" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Data Ingestion Volume */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div>
                  <h3 className="text-base font-bold">Monthly Data Warehouse Growth (TB)</h3>
                  <p className="text-xs text-slate-500">PostgreSQL partitioned storage growth</p>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={CHART_DATA_REVENUE} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }} />
                      <Area type="monotone" dataKey="queries" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorQueries)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 6. RBAC & USER MANAGEMENT ================= */}
        {activeTab === 'rbac' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Role-Based Access Control (RBAC) & Users</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">Managing 200+ enterprise users, JWT roles, and security permissions.</p>
              </div>
              <button className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium text-xs shadow-sm hover:bg-indigo-500">
                + Invite New User
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase font-mono">
                    <tr>
                      <th className="p-3">User Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">RBAC Role</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Last Active</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                    {PLATFORM_USERS.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <td className="p-3 font-semibold text-slate-900 dark:text-white font-sans">{user.name}</td>
                        <td className="p-3 text-slate-500">{user.email}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            user.role === 'Admin' ? 'bg-indigo-500/10 text-indigo-600' :
                            user.role === 'Data Engineer' ? 'bg-violet-500/10 text-violet-600' :
                            user.role === 'Executive' ? 'bg-amber-500/10 text-amber-600' :
                            'bg-slate-100 dark:bg-slate-800 text-slate-600'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500 font-sans">{user.department}</td>
                        <td className="p-3 text-slate-400">{user.lastActive}</td>
                        <td className="p-3">
                          <span className="flex items-center gap-1.5 text-emerald-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 7. GEMINI AI ASSISTANT ================= */}
        {activeTab === 'ai' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Gemini AI Data Assistant</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">Natural language to SQL generation, ETL anomaly analysis, and executive summaries.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold">
                  Powered by gemini-4-hydrogen
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Prompt Controls */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-bold mb-2">Select AI Task Mode</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'sql', label: 'NL to SQL' },
                      { id: 'anomaly', label: 'Diagnose' },
                      { id: 'summary', label: 'Executive' }
                    ].map(mode => (
                      <button
                        key={mode.id}
                        onClick={() => setAiMode(mode.id as any)}
                        className={`py-2 text-xs font-medium rounded-xl transition-colors ${
                          aiMode === mode.id
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleAiSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Your Prompt / Question</label>
                    <textarea
                      value={aiPrompt}
                      onChange={e => setAiPrompt(e.target.value)}
                      placeholder={
                        aiMode === 'sql' ? 'e.g., Write a PostgreSQL query to find top 5 customers by MRR in 2026...' :
                        aiMode === 'anomaly' ? 'e.g., Why did the Salesforce CRM sync pipeline experience a 400ms latency spike?' :
                        'e.g., Generate a Chief Data Officer executive brief on Q3 revenue growth and pipeline stability.'
                      }
                      className="w-full h-32 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-mono"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isAiLoading || !aiPrompt.trim()}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    <Sparkles className={`w-4 h-4 ${isAiLoading ? 'animate-spin' : ''}`} />
                    <span>{isAiLoading ? 'Generating AI Response...' : 'Run Gemini Assistant'}</span>
                  </button>
                </form>
              </div>

              {/* AI Output Display */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      <span>DataPulse AI Intelligence Engine</span>
                    </h3>
                    <span className="text-xs text-slate-400 font-mono">Model: gemini-4-hydrogen</span>
                  </div>

                  <div className="rounded-xl bg-slate-950 text-emerald-400 p-5 font-mono text-xs overflow-x-auto min-h-[280px] max-h-[450px]">
                    {aiOutput ? (
                      <pre className="whitespace-pre-wrap">{aiOutput}</pre>
                    ) : (
                      <div className="text-slate-500 flex flex-col items-center justify-center h-48 text-center">
                        <Sparkles className="w-8 h-8 mb-2 opacity-30" />
                        <p>Enter a prompt and click "Run Gemini Assistant" to generate SQL queries, pipeline diagnostics, or executive reports.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                  <span>Server-side secure API proxy configured via environment secrets.</span>
                  <span>WCAG AA Contrast Compliant</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
