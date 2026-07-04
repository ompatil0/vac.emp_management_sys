import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  Users,
  Building2,
  UserCheck,
  UserX,
  History,
  TrendingUp,
  PieChart as PieIcon
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } catch (error) {
        console.error('Fetch Stats Error:', error);
        toast.error('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-10">
        <p className="text-slate-500">Failed to load dashboard data. Check database connections.</p>
      </div>
    );
  }

  const { counts, recentActivities, departmentStats, weeklyTrends } = stats;

  // Chart 1: Attendance trends (Bar Chart)
  const barChartData = {
    labels: weeklyTrends.map((t) => t.dayName),
    datasets: [
      {
        label: 'Present',
        data: weeklyTrends.map((t) => t.present),
        backgroundColor: 'rgba(14, 165, 233, 0.85)', // primary-500
        borderRadius: 6
      },
      {
        label: 'Absent',
        data: weeklyTrends.map((t) => t.absent),
        backgroundColor: 'rgba(239, 68, 68, 0.85)', // red-500
        borderRadius: 6
      },
      {
        label: 'Half Day',
        data: weeklyTrends.map((t) => t.halfDay),
        backgroundColor: 'rgba(245, 158, 11, 0.85)', // amber-500
        borderRadius: 6
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          boxWidth: 8
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  };

  // Chart 2: Department Distribution (Pie Chart)
  const pieChartData = {
    labels: departmentStats.map((d) => d.name),
    datasets: [
      {
        data: departmentStats.map((d) => d.count),
        backgroundColor: [
          '#0ea5e9', // Sky
          '#10b981', // Emerald
          '#f59e0b', // Amber
          '#8b5cf6', // Violet
          '#ec4899', // Pink
          '#64748b'  // Slate
        ],
        borderWidth: 1
      }
    ]
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          boxWidth: 8
        }
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Upper header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">Real-time enterprise statistics, attendance audits, and metrics</p>
      </div>

      {/* Numerical Metrics Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Employees */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-400">Total Employees</p>
            <h3 className="text-3xl font-bold text-slate-800">{counts.totalEmployees}</h3>
            <p className="text-xs text-slate-500">Active: {counts.activeEmployees}</p>
          </div>
          <div className="rounded-lg bg-primary-50 p-3 text-primary-600">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Today Present */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-400">Present Today</p>
            <h3 className="text-3xl font-bold text-slate-800">{counts.presentToday}</h3>
            <p className="text-xs text-slate-500">Half Day: {counts.halfDayToday}</p>
          </div>
          <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
            <UserCheck className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Today Absent */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-400">Absent Today</p>
            <h3 className="text-3xl font-bold text-slate-800">{counts.absentToday}</h3>
            <p className="text-xs text-slate-500">On Leave: {counts.leaveToday}</p>
          </div>
          <div className="rounded-lg bg-red-50 p-3 text-red-600">
            <UserX className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Total Departments */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-400">Total Departments</p>
            <h3 className="text-3xl font-bold text-slate-800">{counts.totalDepartments}</h3>
            <p className="text-xs text-slate-500">Operational divisions</p>
          </div>
          <div className="rounded-lg bg-violet-50 p-3 text-violet-600">
            <Building2 className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Graphs Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Weekly Attendance trends */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-4">
            <TrendingUp className="h-5 w-5 text-primary-500" />
            <h4 className="font-semibold text-slate-800">Weekly Attendance Trends</h4>
          </div>
          <div className="h-80">
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>

        {/* Department distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-4">
            <PieIcon className="h-5 w-5 text-violet-500" />
            <h4 className="font-semibold text-slate-800">Employees by Department</h4>
          </div>
          <div className="h-80 relative flex items-center justify-center">
            {departmentStats.every(d => d.count === 0) ? (
              <p className="text-slate-400 text-sm">No active employees to display distribution.</p>
            ) : (
              <Pie data={pieChartData} options={pieChartOptions} />
            )}
          </div>
        </div>
      </div>

      {/* Bottom Panel: Activity Audit trail */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-4">
          <History className="h-5 w-5 text-slate-500" />
          <h4 className="font-semibold text-slate-800">Recent Operations Log</h4>
        </div>
        <div className="flow-root">
          <ul className="-mb-8">
            {recentActivities.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">No recent activity logs found.</p>
            ) : (
              recentActivities.map((log, idx) => (
                <li key={log._id}>
                  <div className="relative pb-8">
                    {idx !== recentActivities.length - 1 && (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                        aria-hidden="true"
                      />
                    )}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 ring-8 ring-white">
                          🧑‍💻
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-slate-600 font-medium">
                            {log.action}{' '}
                            <span className="font-semibold text-slate-900">by {log.user}</span>
                          </p>
                        </div>
                        <div className="text-right text-xs whitespace-nowrap text-slate-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
