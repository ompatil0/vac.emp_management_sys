import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { ArrowLeft, Save, Upload, User } from 'lucide-react';

const EmployeeForm = () => {
  const { id } = useParams(); // Exists if we are in Edit Mode
  const isEditMode = !!id;
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    salary: '',
    joiningDate: '',
    status: 'Active'
  });

  const [departments, setDepartments] = useState([]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);

  // Fetch departments list
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data);
      } catch (error) {
        console.error('Fetch departments error:', error);
        toast.error('Failed to load departments selection dropdown.');
      }
    };
    fetchDepartments();
  }, []);

  // Fetch employee record if in Edit mode
  useEffect(() => {
    if (isEditMode) {
      const fetchEmployee = async () => {
        try {
          const res = await api.get(`/employees/${id}`);
          const emp = res.data;
          
          // Format date to YYYY-MM-DD for standard html input
          const formattedDate = emp.joiningDate ? new Date(emp.joiningDate).toISOString().split('T')[0] : '';
          
          setFormData({
            name: emp.name || '',
            email: emp.email || '',
            phone: emp.phone || '',
            department: emp.department?._id || emp.department || '',
            designation: emp.designation || '',
            salary: emp.salary || '',
            joiningDate: formattedDate,
            status: emp.status || 'Active'
          });

          if (emp.profilePhoto) {
            setPhotoPreview(emp.profilePhoto);
          }
        } catch (error) {
          console.error('Fetch employee error:', error);
          toast.error('Failed to load employee details.');
          navigate('/employees');
        } finally {
          setFetching(false);
        }
      };
      fetchEmployee();
    }
  }, [id, isEditMode, navigate]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle Photo File change
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (under 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Profile photo must be smaller than 5MB.');
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  // Handle Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validations
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() ||
        !formData.department || !formData.designation.trim() || !formData.salary || !formData.joiningDate) {
      toast.error('Please fill out all required fields.');
      return;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      toast.error('Mobile number must be exactly 10 digits.');
      return;
    }

    setLoading(true);

    try {
      // Construct FormData for file upload support
      const data = new FormData();
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('phone', formData.phone);
      data.append('department', formData.department);
      data.append('designation', formData.designation);
      data.append('salary', formData.salary);
      data.append('joiningDate', formData.joiningDate);
      data.append('status', formData.status);

      if (photoFile) {
        data.append('profilePhoto', photoFile);
      }

      if (isEditMode) {
        await api.put(`/employees/${id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Employee record updated successfully!');
      } else {
        await api.post('/employees', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Employee registered successfully!');
      }

      navigate('/employees');
    } catch (error) {
      console.error('Save employee error:', error);
      toast.error(error.response?.data?.error || 'Failed to save employee record.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back navigations link */}
      <div className="flex items-center space-x-2">
        <Link to="/employees" className="flex items-center text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Back to Directory
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-4 mb-6">
          {isEditMode ? 'Edit Employee Details' : 'Register New Employee'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Upload Grid */}
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6 border-b border-slate-100 pb-6">
            <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 border-2 border-dashed border-slate-300 font-semibold text-slate-400 overflow-hidden relative">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <User className="h-10 w-10 text-slate-300" />
              )}
            </div>
            <div className="space-y-2 text-center sm:text-left pt-2">
              <label className="flex items-center justify-center sm:justify-start space-x-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer transition-colors w-fit">
                <Upload className="h-4 w-4" />
                <span>Upload Profile Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-400">Acceptable file formats: JPG, PNG, GIF. Max file size: 5MB.</p>
            </div>
          </div>

          {/* Form input sections */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john.doe@company.com"
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Phone number */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit number"
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Designation */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Designation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                placeholder="Senior Engineer"
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Annual Salary (USD) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                placeholder="75000"
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Joining Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Joining Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Status (Active/Inactive) */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Employee Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Form buttons */}
          <div className="flex justify-end space-x-3 border-t border-slate-100 pt-6">
            <Link
              to="/employees"
              className="rounded-lg bg-slate-100 hover:bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 rounded-lg bg-primary-600 hover:bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-600/10 transition-all duration-200 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? 'Saving...' : 'Save Record'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
