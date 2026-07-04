import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserCheck2,
  BadgeAlert
} from 'lucide-react';

const EmployeeList = () => {
  const { isAdmin, isEditor, isViewer } = useContext(AuthContext);
  const navigate = useNavigate();

  // Employees data state
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filtering queries state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Pagination states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEmployees, setTotalEmployees] = useState(0);

  // Fetch departments for the filter dropdown
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data);
      } catch (error) {
        console.error('Fetch departments error:', error);
      }
    };
    fetchDepartments();
  }, []);

  // Fetch employees list
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 8,
        search: searchTerm,
        department: selectedDept,
        status: selectedStatus
      };
      const res = await api.get('/employees', { params });
      setEmployees(res.data.employees);
      setTotalPages(res.data.totalPages);
      setTotalEmployees(res.data.totalEmployees);
    } catch (error) {
      console.error('Fetch employees error:', error);
      toast.error('Failed to load employee directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, selectedDept, selectedStatus]);

  // Handle manual trigger search
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees();
  };

  // Delete employee trigger
  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you absolutely sure you want to delete employee file for "${name}"? This will delete all their historical attendance logs.`)) {
      try {
        await api.delete(`/employees/${id}`);
        toast.success(`Deleted ${name} record successfully.`);
        // Reload list
        if (employees.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchEmployees();
        }
      } catch (error) {
        console.error('Delete employee error:', error);
        toast.error(error.response?.data?.error || 'Failed to delete employee.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Employee Directory</h1>
          <p className="text-sm text-slate-500">View and update employee files, roles, and status codes</p>
        </div>
        {isAdmin() && (
          <Link
            to="/employees/new"
            className="flex items-center justify-center space-x-2 rounded-lg bg-primary-600 hover:bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-600/10 hover:shadow-primary-600/20 transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>Add Employee</span>
          </Link>
        )}
      </div>

      {/* Filter and Search Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {/* Search box */}
          <div className="relative sm:col-span-2">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search by Name or Designation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 py-2 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>

            <button
              type="submit"
              className="rounded-lg bg-slate-100 hover:bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors"
            >
              Go
            </button>
          </div>
        </form>
      </div>

      {/* Main Table view */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="text-slate-400 font-semibold text-lg">No Employee Records Found</p>
              <p className="text-slate-500 text-sm">Try modifying search term or filters.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Avatar</th>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Designation</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joining Date</th>
                  {(!isViewer() || isAdmin()) && <th className="px-6 py-4 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50/55 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {emp.profilePhoto ? (
                        <img
                          src={emp.profilePhoto}
                          alt={emp.name}
                          className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/150';
                          }}
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 border border-slate-200 font-semibold text-slate-500">
                          {emp.name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-900">
                      {emp.employeeId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-semibold text-slate-800">{emp.name}</div>
                        <div className="text-xs text-slate-400">{emp.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      {emp.department ? emp.department.name : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      {emp.designation}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {emp.status === 'Active' ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                          <UserCheck2 className="mr-1 h-3 w-3" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 border border-slate-200">
                          <BadgeAlert className="mr-1 h-3 w-3" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      {new Date(emp.joiningDate).toLocaleDateString()}
                    </td>
                    {(!isViewer() || isAdmin()) && (
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          {(isAdmin() || isEditor()) && (
                            <button
                              onClick={() => navigate(`/employees/edit/${emp._id}`)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary-600 transition-colors"
                              title="Edit record"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          )}
                          {isAdmin() && (
                            <button
                              onClick={() => handleDelete(emp._id, emp.name)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                              title="Delete record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer controls for Pagination */}
        {!loading && employees.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
            <div className="text-xs font-medium text-slate-500">
              Showing <span className="text-slate-800">{(page - 1) * 8 + 1}</span> to{' '}
              <span className="text-slate-800">
                {Math.min(page * 8, totalEmployees)}
              </span>{' '}
              of <span className="text-slate-800">{totalEmployees}</span> employee files
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeList;
