'use client';

import React, { useState, useEffect } from 'react';
import { Users, CheckCircle2, Trophy, Zap } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/axios';
import { AdminSummary } from '../../types/admin';

export default function AdminDashboard() {
  const [data, setData] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getStats() {
      try {
        const { data: result } = await api.get('/admin/stats');
        if (result.success) {
          setData({
            activeUsers: result.stats.totalUsers,
            totalCompletions: result.stats.totalCompletions,
            averageCompletion: result.stats.averageCompletion,
            totalXP: result.stats.totalSystemXP,
          });
        }
      } catch (error) {
        toast.error('Could not load admin stats. Are you logged in as an admin?');
        console.error('Dashboard Error:', error);
      } finally {
        setLoading(false);
      }
    }
    getStats();
  }, []);

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-zinc-500 font-mono">Loading statistics...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-white tracking-tight">System Overview</h1>
        <p className="text-zinc-500 mt-2">Live numbers from your database.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard
          title="Students"
          value={data?.activeUsers ?? 0}
          icon={<Users className="text-blue-400" />}
          trend="Registered"
        />
        <StatCard
          title="Topics Completed"
          value={data?.totalCompletions ?? 0}
          icon={<Trophy className="text-emerald-400" />}
          trend="All students"
        />
        <StatCard
          title="Avg. Completion"
          value={`${data?.averageCompletion ?? 0}%`}
          icon={<CheckCircle2 className="text-purple-400" />}
          trend="Of the course"
        />
        <StatCard
          title="Total XP Earned"
          value={data?.totalXP ?? 0}
          icon={<Zap className="text-orange-400" />}
          trend="All students"
        />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string; value: string | number; icon: React.ReactNode; trend: string }) {
  return (
    <div className="p-6 rounded-2xl border border-zinc-800 bg-[#0c0c0e] hover:border-zinc-700 transition-colors duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800">
          {icon}
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400">
          {trend}
        </span>
      </div>
      <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider">{title}</p>
      <h3 className="text-3xl font-mono font-bold mt-2 text-white">{value}</h3>
    </div>
  );
}
