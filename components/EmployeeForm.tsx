import React, { useState } from 'react';
import { Employee } from '../types';
import { createEmployee } from '../services/api';
import { Save, Loader2, CheckCircle, XCircle } from 'lucide-react';

interface EmployeeFormProps {
  // CHANGE: Updated to accept the created employee object
  onSuccess: (employee: Employee) => void;
  onCancel?: () => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ onSuccess, onCancel }) => {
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
      dateOfJoining: new Date().toISOString().split('T')[0],
      workLocation: ''
    },
    contact: {
      officialEmail: '',
      personalEmail: '',
      phoneNumber: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      emergencyContactName: '',
      emergencyContactPhone: ''
    }
  };

  const [formData, setFormData] = useState<Employee>(initialFormState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, section?: 'jobDetails' | 'contact') => {
    const { name, value } = e.target;
    
    let processedValue: any = value;
    if (name === 'managerId') {
      processedValue = value === '' ? null : parseInt(value, 10);
    }
    
    if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section]!,
          [name]: value 
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      // 1. Capture the response from the API (which includes the new ID)
      const createdEmployee = await createEmployee(formData);
      
      // 2. Show success message
      setMessage({ type: 'success', text: `Employee created! System ID: ${createdEmployee.id}` });
      
      // 3. Clear form
      setFormData(initialFormState); 
      
      // 4. Pass the full employee object back to App.tsx
      setTimeout(() => {
        onSuccess(createdEmployee);
      }, 1500);
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || error.message || 'Failed to create employee.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">New Employee Registration</h2>
          <p className="text-sm text-slate-500">Fill in the details to create a new system identity.</p>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
            <XCircle size={24} />
          </button>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 space-y-8">
        {message && (
          <div className={`p-4 rounded-lg flex items-center gap-3 animate-bounce ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
            <p className="text-sm font-semibold">{message.text}</p>
          </div>
        )}

        {/* 1. Personal Details */}
        <section>
          <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-8 h-px bg-blue-200"></span> Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Employee Code</label>
              <input required name="employeeCode" value={formData.employeeCode} onChange={handleInputChange} placeholder="EMP001" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">First Name</label>
              <input required name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Last Name</label>
              <input required name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Manager ID</label>
              <input type="number" name="managerId" value={formData.managerId || ''} onChange={handleInputChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="Optional" />
            </div>
          </div>
        </section>

        {/* 2. Job Details */}
        <section>
          <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-8 h-px bg-blue-200"></span> Job Assignment
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Department</label>
              <input required name="department" value={formData.jobDetails.department} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Job Title</label>
              <input required name="jobTitle" value={formData.jobDetails.jobTitle} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Work Location</label>
              <input name="workLocation" value={formData.jobDetails.workLocation} onChange={(e) => handleInputChange(e, 'jobDetails')} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
          </div>
        </section>

        {/* 3. Contact & Emergency */}
        <section>
          <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-8 h-px bg-blue-200"></span> Contact & Emergency
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Official Email</label>
              <input required type="email" name="officialEmail" value={formData.contact.officialEmail} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Emergency Contact Name</label>
              <input name="emergencyContactName" value={formData.contact.emergencyContactName} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Emergency Phone</label>
              <input name="emergencyContactPhone" value={formData.contact.emergencyContactPhone} onChange={(e) => handleInputChange(e, 'contact')} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            </div>
          </div>
        </section>

        <div className="pt-6 flex justify-end gap-4 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-50 rounded-lg transition">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="flex items-center px-8 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all disabled:opacity-50">
            {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : <Save className="mr-2 h-5 w-5" />}
            Register Employee
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;