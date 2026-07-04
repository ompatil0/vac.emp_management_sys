import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FileSpreadsheet, Calendar, TrendingUp } from 'lucide-react';

const AttendanceReport = () => {
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');

  const [year, setYear] = useState(String(currentYear));
  const [month, setMonth] = useState(currentMonth);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);

  const months = [
    { value: '01', name: 'January' },
    { value: '02', name: 'February' },
    { value: '03', name: 'March' },
    { value: '04', name: 'April' },
    { value: '05', name: 'May' },
    { value: '06', name: 'June' },
    { value: '07', name: 'July' },
    { value: '08', name: 'August' },
    { value: '09', name: 'September' },
    { value: '10', name: 'October' },
    { value: '11', name: 'November' },
    { value: '12', name: 'December' }
  ];

  // List of last 5 years
  const years = Array.from({ length: 5 }, (_, i) => String(currentYear - i));

  const fetchMonthlyReport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/attendance/report', {
        params: { month, year }
      });
      setReportData(res.data);
    } catch (error) {
      console.error('Fetch monthly report error:', error);
      toast.error('Failed to load monthly attendance report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonthlyReport();
  }, [month, year]);

  const calculateAttendanceRate = (present, halfDay, total) => {
    if (total === 0) return '0%';
    // Half Day counts as 0.5 days present
    const attendanceVal = present + halfDay * 0.5;
    const rate = (attendanceVal / total) * 100;
    return `${rate.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Upper Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Monthly Attendance Report</h1>
          <p className="text-sm text-slate-500">Analyze employee attendance rates and leaves by month</p>
        </div>

        {/* Date Filter Widget */}
        <div className="flex space-x-3 bg-white border border-slate-200 rounded-lg p-2 shadow-sm max-w-sm">
          <div className="flex items-center space-x-1.5 px-2 py-1">
            <Calendar className="h-4 w-4 text-slate-400" />
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="text-xs font-semibold text-slate-700 bg-transparent outline-none cursor-pointer"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="w-px bg-slate-200" />

          <div className="flex items-center space-x-1.5 px-2 py-1">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="text-xs font-semibold text-slate-700 bg-transparent outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Report Table view */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : reportData.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="text-slate-400 font-semibold text-lg">No Attendance Records Found</p>
              <p className="text-slate-500 text-sm">Please mark attendance logs first for selected month.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Emp ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4 text-center">Presents</th>
                  <th className="px-6 py-4 text-center">Absents</th>
                  <th className="px-6 py-4 text-center">Half Days</th>
                  <th className="px-6 py-4 text-center">Leaves</th>
                  <th className="px-6 py-4 text-center">Days Marked</th>
                  <th className="px-6 py-4 text-center">Present Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {reportData.map((row) => {
                  const rateStr = calculateAttendanceRate(
                    row.presentCount,
                    row.halfDayCount,
                    row.totalDaysMarked
                  );
                  const rateNum = parseFloat(rateStr);

                  let rateColor = 'text-slate-500 bg-slate-100';
                  if (row.totalDaysMarked > 0) {
                    if (rateNum >= 90) rateColor = 'text-emerald-700 bg-emerald-50 border border-emerald-200';
                    else if (rateNum >= 75) rateColor = 'text-amber-700 bg-amber-50 border border-amber-200';
                    else rateColor = 'text-red-700 bg-red-50 border border-red-200';
                  }

                  return (
                    <tr key={row._id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-800">
                        {row.employeeId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-900">
                        {row.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                        {row.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center font-medium text-emerald-600">
                        {row.presentCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center font-medium text-red-500">
                        {row.absentCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center font-medium text-amber-500">
                        {row.halfDayCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center font-medium text-blue-500">
                        {row.leaveCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-slate-500 font-semibold">
                        {row.totalDaysMarked}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${rateColor}`}>
                          <TrendingUp className="mr-1 h-3 w-3 flex-shrink-0" />
                          {rateStr}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceReport;
