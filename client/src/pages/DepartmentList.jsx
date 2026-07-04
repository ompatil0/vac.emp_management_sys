import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Building2, Plus, Edit2, Trash2, Save, X, Info } from 'lucide-react';

const DepartmentList = () => {
  const { isAdmin } = useContext(AuthContext);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states (inline additions/edits)
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (error) {
      console.error('Fetch departments error:', error);
      toast.error('Failed to load departments list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleEditClick = (dept) => {
    setEditId(dept._id);
    setName(dept.name);
    setDescription(dept.description);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Department name is required.');
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        // Edit Mode
        const res = await api.put(`/departments/${editId}`, {
          name: name.trim(),
          description: description.trim()
        });
        toast.success('Department updated successfully!');
        setDepartments((prev) =>
          prev.map((d) => (d._id === editId ? res.data : d))
        );
      } else {
        // Add Mode
        const res = await api.post('/departments', {
          name: name.trim(),
          description: description.trim()
        });
        toast.success('Department created successfully!');
        setDepartments((prev) => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
      }
      handleCancel();
    } catch (error) {
      console.error('Save department error:', error);
      toast.error(error.response?.data?.error || 'Failed to save department.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, deptName) => {
    if (window.confirm(`Are you sure you want to delete the "${deptName}" department?`)) {
      try {
        await api.delete(`/departments/${id}`);
        toast.success('Department deleted successfully.');
        setDepartments((prev) => prev.filter((d) => d._id !== id));
      } catch (error) {
        console.error('Delete department error:', error);
        toast.error(error.response?.data?.error || 'Failed to delete department.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Departments</h1>
          <p className="text-sm text-slate-500">Manage operational business units and departments</p>
        </div>
        {isAdmin() && !showForm && (
          <button
            onClick={() => {
              setEditId(null);
              setShowForm(true);
            }}
            className="flex items-center justify-center space-x-2 rounded-lg bg-primary-600 hover:bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-600/10 transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>Add Department</span>
          </button>
        )}
      </div>

      {/* Editor Panel Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
        {/* Department Entry Form (Admin Only) */}
        {showForm && isAdmin() && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800">
                {editId ? 'Edit Department' : 'New Department'}
              </h3>
              <button onClick={handleCancel} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Finance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 py-2 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Description
                </label>
                <textarea
                  placeholder="Describe department operations..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 py-2 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                />
              </div>

              <div className="flex space-x-2 justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center space-x-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Main List Table */}
        <div className={`rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden ${
          showForm && isAdmin() ? 'lg:col-span-2' : 'lg:col-span-3'
        }`}>
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : departments.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="text-slate-400 font-semibold text-lg">No Departments Configured</p>
              <p className="text-slate-500 text-sm">Add custom divisions or seed default records.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Icon</th>
                  <th className="px-6 py-4">Department Name</th>
                  <th className="px-6 py-4">Description</th>
                  {isAdmin() && <th className="px-6 py-4 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {departments.map((dept) => (
                  <tr key={dept._id} className="hover:bg-slate-50/55 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                        <Building2 className="h-4 w-4" />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-900">
                      {dept.name}
                    </td>
                    <td className="px-6 py-4 text-slate-500 max-w-sm truncate">
                      {dept.description || <span className="text-slate-300 italic">No description provided</span>}
                    </td>
                    {isAdmin() && (
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleEditClick(dept)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary-600 transition-colors"
                            title="Edit division"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(dept._id, dept.name)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                            title="Delete division"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {!isAdmin() && (
        <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-4 text-xs font-semibold">
          <Info className="h-4 w-4 flex-shrink-0" />
          <span>Note: Non-Admin roles do not have permission to modify department definitions.</span>
        </div>
      )}
    </div>
  );
};

export default DepartmentList;
