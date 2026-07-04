import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Calendar, Save, CheckCircle, Search, HelpCircle } from 'lucide-react';

const AttendanceMark = () => {
  const { isViewer } = useContext(AuthContext);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [employeesData, setEmployeesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [submittingRow, setSubmittingRow] = useState(null);

  // Fetch attendance list for selected date
  const fetchDailyAttendance = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/attendance/date/${date}`);
      setEmployeesData(res.data);
    } catch (error) {
      console.error('Fetch daily attendance error:', error);
      toast.error('Failed to load attendance list for this date.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyAttendance();
  }, [date]);

  // Handle status changes in local state
  const handleStatusChange = (employeeId, status) => {
    setEmployeesData((prev) =>
      prev.map((item) => {
        if (item.employee._id === employeeId) {
          // Set default check-in/out times based on status
          let checkIn = '';
          let checkOut = '';
          if (status === 'Present') {
            checkIn = '09:00';
            checkOut = '17:00';
          } else if (status === 'Half Day') {
            checkIn = '09:00';
            checkOut = '13:00';
          }
          return {
            ...item,
            attendance: {
              ...item.attendance,
              status,
              checkIn,
              checkOut
            }
          };
        }
        return item;
      })
    );
  };

  // Handle manual time input changes
  const handleTimeChange = (employeeId, field, value) => {
    setEmployeesData((prev) =>
      prev.map((item) => {
        if (item.employee._id === employeeId) {
          return {
            ...item,
            attendance: {
              ...item.attendance,
              [field]: value
            }
          };
        }
        return item;
      })
    );
  };

  // Save single employee attendance row
  const saveAttendanceRow = async (employeeId, record) => {
    setSubmittingRow(employeeId);
    try {
      const payload = {
        employee: employeeId,
        date,
        status: record.status,
        checkIn: record.checkIn,
        checkOut: record.checkOut
      };

      await api.post('/attendance', payload);
      toast.success('Attendance updated successfully!');
      
      // Update local state to reflect marked state
      setEmployeesData((prev) =>
        prev.map((item) => {
          if (item.employee._id === employeeId) {
            return {
              ...item,
              attendance: {
                ...item.attendance,
                _id: 'marked' // dummy id to show marked status
              }
            };
          }
          return item;
        })
      );
    } catch (error) {
      console.error('Save attendance error:', error);
      toast.error(error.response?.data?.error || 'Failed to update attendance.');
    } finally {
      setSubmittingRow(null);
    }
  };

  // Filter local state based on search term
  const filteredEmployees = employeesData.filter(
    (item) =>
      item.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Mark Attendance</h1>
          <p className="text-sm text-slate-500">Record daily check-ins, leaves, and absents</p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-lg p-2.5 shadow-sm max-w-xs">
          <Calendar className="h-5 w-5 text-primary-500 flex-shrink-0" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-sm font-semibold text-slate-700 focus:outline-none"
            aria-label="Select attendance date"
          />
        </div>
      </div>

      {/* Filter and search panels */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Employee Name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table grid display */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="text-slate-400 font-semibold text-lg">No Active Employees Found</p>
              <p className="text-slate-500 text-sm">Please register active employees to mark attendance.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Status Select</th>
                  <th className="px-6 py-4">Check-In</th>
                  <th className="px-6 py-4">Check-Out</th>
                  <th className="px-6 py-4 text-center">Save Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredEmployees.map((item) => {
                  const emp = item.employee;
                  const record = item.attendance;
                  const isMarked = !!record._id;

                  const showTimeInputs = record.status === 'Present' || record.status === 'Half Day';

                  return (
                    <tr key={emp._id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="font-semibold text-slate-800">{emp.name}</div>
                          <div className="text-xs text-slate-400">{emp.employeeId}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                        {emp.department ? emp.department.name : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-1.5">
                          {['Present', 'Absent', 'Half Day', 'Leave'].map((status) => {
                            let colorClass = 'border-slate-200 text-slate-600 hover:bg-slate-50';
                            if (record.status === status) {
                              if (status === 'Present') colorClass = 'bg-emerald-500 border-emerald-500 text-white shadow-sm';
                              else if (status === 'Absent') colorClass = 'bg-red-500 border-red-500 text-white shadow-sm';
                              else if (status === 'Half Day') colorClass = 'bg-amber-500 border-amber-500 text-white shadow-sm';
                              else if (status === 'Leave') colorClass = 'bg-blue-500 border-blue-500 text-white shadow-sm';
                            }

                            return (
                              <button
                                key={status}
                                type="button"
                                disabled={isViewer()}
                                onClick={() => handleStatusChange(emp._id, status)}
                                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-150 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${colorClass}`}
                              >
                                {status}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {showTimeInputs ? (
                          <input
                            type="time"
                            value={record.checkIn}
                            disabled={isViewer()}
                            onChange={(e) => handleTimeChange(emp._id, 'checkIn', e.target.value)}
                            className="rounded-lg border border-slate-200 py-1.5 px-2.5 text-xs text-slate-700 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                            aria-label={`Check-in time for ${emp.name}`}
                          />
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {showTimeInputs ? (
                          <input
                            type="time"
                            value={record.checkOut}
                            disabled={isViewer()}
                            onChange={(e) => handleTimeChange(emp._id, 'checkOut', e.target.value)}
                            className="rounded-lg border border-slate-200 py-1.5 px-2.5 text-xs text-slate-700 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                            aria-label={`Check-out time for ${emp.name}`}
                          />
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {isViewer() ? (
                          <span className="text-slate-400 text-xs">Read Only</span>
                        ) : record.status === 'Not Marked' ? (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500 border border-slate-200">
                            <HelpCircle className="mr-1 h-3 w-3" />
                            Pending
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => saveAttendanceRow(emp._id, record)}
                            disabled={submittingRow === emp._id}
                            className={`inline-flex items-center space-x-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                              isMarked
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/70'
                                : 'bg-primary-600 border-primary-600 text-white hover:bg-primary-500 shadow-sm'
                            }`}
                          >
                            {submittingRow === emp._id ? (
                              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
                            ) : isMarked ? (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <>
                                <Save className="h-3.5 w-3.5" />
                                <span>Save</span>
                              </>
                            )}
                          </button>
                        )}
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

export default AttendanceMark;
