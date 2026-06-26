import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileCheck, AlertCircle, FileSpreadsheet, Loader2 } from 'lucide-react';

const EmployeeImport = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setMessage({ type: '', text: '' }); // Reset message on new file selection
    }
  };

  const handleUpload = async () => {
    // 1. Validate File Selection
    if (!file) {
      setMessage({ type: 'error', text: 'Please select an Excel file first!' });
      return;
    }

    // 2. ✅ UPDATED: Get Token from sessionStorage and use 'accessToken' key
    // အစ်မရဲ့ authSlice ထဲမှာ sessionStorage.setItem("accessToken", ...) လို့ ရေးထားလို့ပါ
    const token = sessionStorage.getItem('accessToken');
    
    if (!token) {
      setMessage({ type: 'error', text: 'Session expired. Please log in again.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.post('http://localhost:8080/api/v1/employees/import', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}` 
        }
      });

      // Show success message from backend
      setMessage({ 
        type: 'success', 
        text: response.data || 'Employee data imported successfully!' 
      });
      
      setFile(null); // Clear file after success
      if (fileInputRef.current) fileInputRef.current.value = '';
      
    } catch (error: any) {
      // 3. Error Handling with English Messages
      if (error.response) {
        const status = error.response.status;
        if (status === 403) {
          setMessage({ type: 'error', text: 'Access Denied: Admin privileges required.' });
        } else if (status === 401) {
          setMessage({ type: 'error', text: 'Authentication failed. Please log in again.' });
        } else {
          // Display backend validation error (e.g., Duplicate Staff No)
          setMessage({ type: 'error', text: error.response.data || 'Import failed. Please check your Excel format.' });
        }
      } else {
        setMessage({ type: 'error', text: 'Connection Error: Cannot reach the server.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#044f76]">Employee Data Import</h1>
        <p className="text-gray-500 mt-2">Bulk import employee records using Excel (Admin Only).</p>
      </div>
      
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        
        {/* Clickable Upload Area */}
        <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-16 transition-all cursor-pointer bg-gray-50/50 
          ${file ? 'border-green-400 bg-green-50/20' : 'border-gray-300 hover:border-[#044f76] hover:bg-gray-50'}`}>
          
          <input 
            type="file" 
            ref={fileInputRef}
            accept=".xlsx, .xls" 
            onChange={handleFileChange}
            className="hidden" 
          />
          
          {file ? (
            <FileSpreadsheet className="w-20 h-20 text-green-600 mb-4 animate-bounce-short" />
          ) : (
            <Upload className="w-20 h-20 text-gray-400 mb-4" />
          )}
          
          <p className="text-lg text-gray-700 mb-2 font-semibold text-center">
            {file ? `Selected: ${file.name}` : "Click to select or drag and drop your Excel file"}
          </p>
          <p className="text-sm text-gray-400 italic">Supports .xlsx, .xls formats</p>
        </label>

        {/* Feedback Message Section */}
        {message.text && (
          <div className={`mt-8 p-5 rounded-xl flex items-start space-x-4 border-l-4 shadow-sm animate-in fade-in slide-in-from-top-4 ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border-green-500' 
              : 'bg-red-50 text-red-800 border-red-500'
          }`}>
            {message.type === 'success' ? (
              <FileCheck className="w-6 h-6 mt-0.5 text-green-600" />
            ) : (
              <AlertCircle className="w-6 h-6 mt-0.5 text-red-600" />
            )}
            <div>
              <p className="font-bold">{message.type === 'success' ? 'Success' : 'Error Occurred'}</p>
              <p className="text-sm opacity-90">{message.text}</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className={`mt-10 w-full py-4 rounded-xl font-extrabold text-lg text-white transition-all shadow-lg active:scale-[0.98] flex items-center justify-center space-x-3
            ${loading || !file ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-[#044f76] hover:bg-[#033d5a] hover:shadow-[#044f76]/30'}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Processing... Please wait</span>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              <span>Start Bulk Import</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-400 italic">
          Note: Ensure Staff Numbers in the Excel file are unique and do not already exist in the system.
        </p>
      </div>
    </div>
  );
};

export default EmployeeImport;