import React, { useState } from 'react';
import { useStudyStore } from '../store/useStudyStore';
import { 
  User, Home, Sliders, Grid, Settings as SettingsIcon, 
  Users, ArrowUpCircle, Lock, FileText, DollarSign, 
  Map, Bell, Smartphone, Mail, Monitor, ChevronDown,
  Download, Upload, Save, Eye, EyeOff, AlertTriangle,
  Check, FileJson, FileSpreadsheet, Calendar, RefreshCw
} from 'lucide-react';
import { downloadJSON, downloadCSV, readJSONFile } from '../utils/downloadHelpers';
import { generateSubjectsCSV, generateModulesCSV, generateTasksCSV } from '../utils/csvExport';
import GoogleCalendarSync from '../components/Dashboard/GoogleCalendarSync';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const { settings, updateSettings, subjects, modules, tasks, exportData, importData } = useStudyStore();
  
  // State for real functionality
  const [apiKey, setApiKey] = useState(settings.googleApiKey || '');
  const [isSaved, setIsSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Dummy state for UI toggles
  const [notifications, setNotifications] = useState({
    productivity: true,
    newEvent: true,
    newTeam: true,
    mobile: true,
    desktop: true,
    email: false,
    twoFactor: true
  });

  const handleSaveSettings = () => {
    updateSettings({ googleApiKey: apiKey });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Data Management Handlers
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

    const confirmed = window.confirm(
      'This will replace all your current data. Are you sure you want to continue?'
    );
    
    if (!confirmed) {
      event.target.value = '';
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
        }, 3000);
      } else {
        setStatusMessage({ type: 'error', text: `Import failed: ${result.error}` });
      }
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Import failed: ${error.message}` });
    } finally {
      setIsLoading(false);
      event.target.value = '';
    }
  };

  const handleResetData = () => {
     if(window.confirm("Are you sure you want to reset all data? This cannot be undone.")) {
        localStorage.clear();
        window.location.reload();
     }
  }

  const sidebarItems = [
    {
      title: 'ACCOUNT',
      items: [
        { id: 'profile', label: 'My Profile', icon: User },
        { id: 'general', label: 'General', icon: Home },
        { id: 'preferences', label: 'Preferences', icon: Sliders },
        { id: 'applications', label: 'Applications', icon: Grid },
      ]
    },
    {
      title: 'WORKSPACE',
      items: [
        { id: 'Settings', label: 'Settings', icon: SettingsIcon },
        { id: 'members', label: 'Members', icon: Users },
        { id: 'upgrade', label: 'Upgrade', icon: ArrowUpCircle },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'templates', label: 'Templates', icon: FileText },
        { id: 'billing', label: 'Billing', icon: DollarSign },
        { id: 'roadmaps', label: 'Roadmaps', icon: Map },
      ]
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="max-w-3xl animate-in fade-in duration-500">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">My Notifications</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-4 flex justify-between">
                    Notify me when...
                    <span className="text-indigo-600 cursor-pointer text-xs">About notifications?</span>
                  </h3>
                  <div className="space-y-3">
                    {[
                      { key: 'productivity', label: 'Daily productivity update' },
                      { key: 'newEvent', label: 'New event created' },
                      { key: 'newTeam', label: 'When added on new team' }
                    ].map((item) => (
                      <label key={item.key} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${notifications[item.key] ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'}`}
                             onClick={() => toggleNotification(item.key)}>
                          {notifications[item.key] && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <span className="text-sm text-gray-600 group-hover:text-gray-900">{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-gray-100">
                   {[
                     { key: 'mobile', title: 'Mobile push notifications', desc: 'Receive push notification whenever your organisation requires your attentions' },
                     { key: 'desktop', title: 'Desktop Notification', desc: 'Receive desktop notification whenever your organisation requires your attentions' },
                     { key: 'email', title: 'Email Notification', desc: 'Receive email whenever your organisation requires your attentions' },
                   ].map((item) => (
                     <div key={item.key} className="flex items-center justify-between">
                       <div>
                         <h4 className="text-sm font-medium text-gray-900">{item.title}</h4>
                         <p className="text-xs text-gray-500 mt-1 max-w-md">{item.desc}</p>
                       </div>
                       <button 
                         onClick={() => toggleNotification(item.key)}
                         className={`w-11 h-6 rounded-full transition-colors relative ${notifications[item.key] ? 'bg-indigo-600' : 'bg-gray-200'}`}
                       >
                         <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${notifications[item.key] ? 'left-6' : 'left-1'}`} />
                       </button>
                     </div>
                   ))}
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">My Settings</h2>
              
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Appearance</h4>
                    <p className="text-xs text-gray-500 mt-1">Customize how your themes look on your device.</p>
                  </div>
                  <div className="relative">
                    <select className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg pl-4 pr-10 py-2 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer hover:bg-gray-100 transition-colors">
                      <option>Light</option>
                      <option>Dark</option>
                      <option>System</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Two-factor authentication</h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-lg">Keep your account secure by enabling 2FA via SMS or using a temporary one-time passcode (TOTP).</p>
                  </div>
                  <button 
                    onClick={() => toggleNotification('twoFactor')}
                    className={`w-11 h-6 rounded-full transition-colors relative ${notifications.twoFactor ? 'bg-indigo-600' : 'bg-gray-200'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${notifications.twoFactor ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Language</h4>
                    <p className="text-xs text-gray-500 mt-1">Customize your language preference.</p>
                  </div>
                  <div className="relative">
                    <select className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg pl-4 pr-10 py-2 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer hover:bg-gray-100 transition-colors">
                      <option>English (US)</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="max-w-3xl animate-in fade-in duration-500">
             <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Security & API</h2>
              
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-8 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                   <h4 className="text-sm font-bold text-amber-800">Sensitive Information</h4>
                   <p className="text-xs text-amber-700 mt-1">Your API keys are stored locally on your device. Never share these keys with anyone.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Google Gemini API Key</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input 
                        type={showKey ? "text" : "password"}
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-..."
                        className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-mono text-sm text-gray-800"
                      />
                      <button 
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <button 
                      onClick={handleSaveSettings}
                      className={`px-6 py-2.5 rounded-lg font-medium text-white transition-all shadow-sm active:scale-95 ${isSaved ? 'bg-green-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Required for AI Chat functionality.</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'Settings':
        return (
          <div className="max-w-3xl animate-in fade-in duration-500">
             <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Workspace Data</h2>
                {statusMessage && (
                  <div className={`text-xs px-3 py-1 rounded-full font-medium ${
                    statusMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {statusMessage.text}
                  </div>
                )}
              </div>
              
              <div className="space-y-8">
                 {/* Export Section */}
                 <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                       <Download className="w-4 h-4 text-indigo-600" /> Export Data
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <button 
                          onClick={handleExportJSON}
                          className="flex flex-col items-center justify-center p-6 border border-gray-200 rounded-xl hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group text-center"
                       >
                          <FileJson className="w-8 h-8 text-indigo-500 mb-3 group-hover:scale-110 transition-transform" />
                          <span className="font-bold text-gray-900 text-sm">Download JSON Backup</span>
                          <span className="text-xs text-gray-500 mt-1">Complete generic backup of all data</span>
                       </button>
                       <button 
                          onClick={handleExportCSV}
                          className="flex flex-col items-center justify-center p-6 border border-gray-200 rounded-xl hover:border-green-200 hover:bg-green-50/30 transition-all group text-center"
                       >
                          <FileSpreadsheet className="w-8 h-8 text-green-500 mb-3 group-hover:scale-110 transition-transform" />
                          <span className="font-bold text-gray-900 text-sm">Export to CSV</span>
                          <span className="text-xs text-gray-500 mt-1">Spreadsheet compatible files (3 total)</span>
                       </button>
                    </div>
                 </div>

                 <div className="border-t border-gray-100"></div>

                 {/* Import Section */}
                 <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                       <Upload className="w-4 h-4 text-purple-600" /> Import Data
                    </h3>
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-4">
                       <div className="flex gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                             <p className="text-xs text-amber-800 font-bold">Warning: Data Overwrite</p>
                             <p className="text-xs text-amber-700 mt-0.5">Importing will replace all your current data. Please export a backup first.</p>
                          </div>
                       </div>
                    </div>
                    
                    <label className="block">
                       <input
                          type="file"
                          accept=".json"
                          onChange={handleImportJSON}
                          disabled={isLoading}
                          className="hidden"
                          id="settings-import-input"
                       />
                       <div className={`border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-purple-300 hover:bg-purple-50/30 transition-all ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
                          <Upload className="w-8 h-8 text-gray-400 mb-2" />
                          <span className="font-bold text-gray-700 text-sm">
                             {isLoading ? 'Importing Data...' : 'Click to Upload JSON Backup'}
                          </span>
                          <span className="text-xs text-gray-400 mt-1">Only .json files supported</span>
                       </div>
                    </label>
                 </div>

                 <div className="border-t border-gray-100"></div>

                 {/* Google Calendar Sync */}
                 <div>
                     <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                       <Calendar className="w-4 h-4 text-blue-600" /> Google Calendar Sync
                    </h3>
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                       <GoogleCalendarSync />
                    </div>
                 </div>

                 <div className="border-t border-gray-100"></div>

                 {/* Danger Zone */}
                 <div>
                    <h3 className="text-sm font-bold text-red-600 mb-3 flex items-center gap-2">
                       <AlertTriangle className="w-4 h-4" /> Danger Zone
                    </h3>
                    <div className="flex items-center justify-between p-4 border border-red-100 bg-red-50 rounded-xl">
                       <div>
                          <h4 className="font-bold text-red-900 text-sm">Reset Workspace</h4>
                          <p className="text-xs text-red-700 mt-1">Clear all local data and reset app.</p>
                       </div>
                       <button 
                          onClick={handleResetData}
                          className="px-4 py-2 bg-white text-red-600 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors shadow-sm"
                       >
                          Reset All
                       </button>
                    </div>
                 </div>

              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 animate-in fade-in zoom-in duration-300">
            <SettingsIcon className="w-12 h-12 mb-4 opacity-20" />
            <p>This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex -ml-4 -mr-4 -mt-4"> 
      {/* Sidebar - Adjusted margins to fit full height/width if needed within Layout */}
      <aside className="w-64 bg-transparent pl-4 pt-6 pb-6 flex flex-col mr-8">
        <h1 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            Settings <span className="text-gray-400 font-normal">› {activeTab === 'profile' ? 'My Profile' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</span>
        </h1>

        <div className="space-y-8 flex-1 overflow-y-auto pr-4">
          {sidebarItems.map((section, idx) => (
            <div key={idx}>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-3">
                {section.title}
              </h3>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === item.id 
                        ? 'bg-gray-200 text-gray-900' 
                        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                    }`}
                  >
                    <item.icon className="w-4 h-4" strokeWidth={2} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-white rounded-tl-[2rem] shadow-sm border-l border-t border-gray-100 p-10 min-h-[calc(100vh-80px)] mt-4 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-slate-50 rounded-full -translate-y-1/2 translate-x-1/2 z-0 opacity-50 pointer-events-none" />
        
        <div className="relative z-10">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default Settings;
