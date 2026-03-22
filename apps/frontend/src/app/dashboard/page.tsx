import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your crypto trading dashboard with real-time data and AI signals.',
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-surface p-6 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Welcome back! Here's your portfolio overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Portfolio Value', value: '$124,580.00', change: '+2.34%', positive: true },
            { label: "Today's P&L",    value: '+$2,847.20',  change: '+1.87%', positive: true },
            { label: 'Open Trades',    value: '12',          change: '3 pending', positive: null },
            { label: 'AI Signal',      value: 'BULLISH',     change: '78% confidence', positive: true },
          ].map((stat) => (
            <div key={stat.label} className="card hover:glow-blue transition-all duration-300">
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{stat.value}</p>
              <p className={`text-xs mt-1 font-medium ${
                stat.positive === true  ? 'text-positive' :
                stat.positive === false ? 'text-negative'  : 'text-gray-400'
              }`}>{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Placeholder charts area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card min-h-72 flex items-center justify-center">
            <p className="text-gray-500 text-sm">📈 Chart component goes here</p>
          </div>
          <div className="card min-h-72 flex items-center justify-center">
            <p className="text-gray-500 text-sm">🤖 AI Signals panel goes here</p>
          </div>
        </div>
      </div>
    </div>
  );
}
