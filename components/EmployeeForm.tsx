import React, { useState } from 'react';
import { Employee } from '../types';
import { createEmployee } from '../services/api';
import { Save, Loader2, CheckCircle } from 'lucide-react';

interface EmployeeFormProps {
  onSuccess: () => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const initialFormState: Employee = {
    employeeCode: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'MALE',
    managerId: null,
    jobDetails: {
      department: '',
      designation: '',
      jobTitle: '',
      employmentType: 'FULL_TIME',
      dateOfJoining: '',
      workLocation: ''
    },
    contact: {
      officialEmail: '',
      personalEmail: '',
      phoneNumber: '',
      addressLine1: '',
      addressLine2: '',
      city: ''
    }
  };

  const [formData, setFormData] = useState<Employee>(initialFormState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, section?: 'jobDetails' | 'contact') => {
    const { name, value } = e.target;
    
    if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [name]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await createEmployee(formData);
      setMessage({ type: 'success', text: 'Employee created successfully! They can now register their account using the Employee ID.' });
      setFormData(initialFormState); // Reset form
      setTimeout(onSuccess, 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to create employee. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-xl font-semibold text-slate-800">Create New Employee</h2>
        <p className="text-sm text-slate-500 mt-1">Enter employee details to generate an Employee ID.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 space-y-8">
        {message && (
          <div className={`p-4 rounded-md flex items-center ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {message.type === 'success' ? <CheckCircle className="mr-2 h-5 w-5" /> : null}
            {message.text}
          </div>
        )}

        {/* Personal Details */}
        <div>
          <h3 className="text-sm font-medium text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Personal Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Employee Code</label>
              <input required type="text" name="employeeCode" value={formData.employeeCode} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" placeholder="e.g. EMP001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
              <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
              <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
              <input required type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div>
          <h3 className="text-sm font-medium text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Job Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
              <input required type="text" name="department" value={formData.jobDetails.department} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" placeholder="e.g. IT" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Designation</label>
              <input required type="text" name="designation" value={formData.jobDetails.designation} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" placeholder="e.g. Developer" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
              <input required type="text" name="jobTitle" value={formData.jobDetails.jobTitle} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Joining Date</label>
              <input required type="date" name="dateOfJoining" value={formData.jobDetails.dateOfJoining} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Work Location</label>
              <input required type="text" name="workLocation" value={formData.jobDetails.workLocation} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Employment Type</label>
              <select name="employmentType" value={formData.jobDetails.employmentType} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
              </select>
            </div>
          </div>
        </div>

        {/* Contact Details */}
        <div>
          <h3 className="text-sm font-medium text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Contact Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Official Email</label>
              <input required type="email" name="officialEmail" value={formData.contact.officialEmail} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Personal Email</label>
              <input required type="email" name="personalEmail" value={formData.contact.personalEmail} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
              <input required type="tel" name="phoneNumber" value={formData.contact.phoneNumber} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
             <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
              <input required type="text" name="addressLine1" value={formData.contact.addressLine1} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition mb-2" placeholder="Line 1" />
              <input type="text" name="addressLine2" value={formData.contact.addressLine2} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" placeholder="Line 2 (Optional)" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
              <input required type="text" name="city" value={formData.contact.city} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : <Save className="mr-2 h-5 w-5" />}
            Save Employee
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;