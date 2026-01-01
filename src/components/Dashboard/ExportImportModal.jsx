import { useState } from 'react';
import { Download, Upload, X, FileJson, FileSpreadsheet, Calendar } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { downloadJSON, downloadCSV, readJSONFile } from '../../utils/downloadHelpers';
import { generateSubjectsCSV, generateModulesCSV, generateTasksCSV } from '../../utils/csvExport';
import GoogleCalendarSync from './GoogleCalendarSync';

export default function ExportImportModal({ isOpen, onClose }) {
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { subjects, modules, tasks, exportData, importData } = useStudyStore();

  if (!isOpen) return null;

  const handleExportJSON = () => {
    try {
      const jsonData = exportData();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      downloadJSON(jsonData, `study-tracker-data-${timestamp}.json`);
      setStatusMessage({ type: 'success', text: 'Data exported successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Export failed: ${error.message}` });
    }
  };

  const handleExportCSV = () => {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      
      // Generate and download each CSV file
      const subjectsCSV = generateSubjectsCSV(subjects);
      downloadCSV(subjectsCSV, `subjects-${timestamp}.csv`);
      
      const modulesCSV = generateModulesCSV(modules);
      downloadCSV(modulesCSV, `modules-${timestamp}.csv`);
      
      const tasksCSV = generateTasksCSV(tasks);
      downloadCSV(tasksCSV, `tasks-${timestamp}.csv`);
      
      setStatusMessage({ type: 'success', text: '3 CSV files exported successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      setStatusMessage({ type: 'error', text: `CSV export failed: ${error.message}` });
    }
  };

  const handleImportJSON = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Confirm before importing
    const confirmed = window.confirm(
      'This will replace all your current data. Are you sure you want to continue?'
    );
    
    if (!confirmed) {
      event.target.value = ''; // Reset file input
      return;
    }

    setIsLoading(true);
    try {
      const parsedData = await readJSONFile(file);
      const result = importData(parsedData);
      
      if (result.success) {
        setStatusMessage({ type: 'success', text: 'Data imported successfully!' });
        setTimeout(() => {
          setStatusMessage(null);
          onClose();
        }, 2000);
      } else {
        setStatusMessage({ type: 'error', text: `Import failed: ${result.error}` });
      }
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Import failed: ${error.message}` });
    } finally {
      setIsLoading(false);
      event.target.value = ''; // Reset file input
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-slideUp">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Download className="w-6 h-6 text-white" />
            <h2 className="text-2xl font-bold text-white">Export / Import Data</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Export Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Download className="w-5 h-5 text-indigo-600" />
              Export Data
            </h3>
            <div className="space-y-3">
              <button
                onClick={handleExportJSON}
                className="w-full flex items-center justify-center gap-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 py-3 px-4 rounded-xl transition-colors font-medium"
              >
                <FileJson className="w-5 h-5" />
                Export as JSON (Complete Backup)
              </button>
              <button
                onClick={handleExportCSV}
                className="w-full flex items-center justify-center gap-3 bg-green-50 hover:bg-green-100 text-green-700 py-3 px-4 rounded-xl transition-colors font-medium"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Export as CSV (3 files)
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200"></div>

          {/* Import Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Upload className="w-5 h-5 text-purple-600" />
              Import Data
            </h3>
            <div className="space-y-3">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm text-amber-800">
                  ⚠️ Importing will replace all your current data. Make sure to export a backup first!
                </p>
              </div>
              <label className="block">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportJSON}
                  disabled={isLoading}
                  className="hidden"
                  id="import-file-input"
                />
                <div
                  onClick={() => document.getElementById('import-file-input').click()}
                  className={`w-full flex items-center justify-center gap-3 bg-purple-50 hover:bg-purple-100 text-purple-700 py-3 px-4 rounded-xl transition-colors font-medium cursor-pointer ${
                    isLoading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <Upload className="w-5 h-5" />
                  {isLoading ? 'Importing...' : 'Import from JSON File'}
                </div>
              </label>
            </div>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-4 rounded-xl ${
                statusMessage.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-gray-200"></div>

          {/* Google Calendar Sync Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Google Calendar Sync
            </h3>
            <GoogleCalendarSync />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
