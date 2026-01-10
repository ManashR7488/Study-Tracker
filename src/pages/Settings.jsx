import React, { useState } from 'react';
import { useStudyStore } from '../store/useStudyStore';
import { useAIStore } from '../store/useAIStore';
import { 
  User, Home, Sliders, Grid, Settings as SettingsIcon, 
  Users, ArrowUpCircle, Lock, FileText, DollarSign, 
  Map, Bell, Smartphone, Mail, Monitor, ChevronDown,
  Download, Upload, Save, Eye, EyeOff, AlertTriangle,
  Check, FileJson, FileSpreadsheet, Calendar, RefreshCw, Brain
} from 'lucide-react';
import { downloadJSON, downloadCSV, readJSONFile } from '../utils/downloadHelpers';
import { generateSubjectsCSV, generateModulesCSV, generateTasksCSV } from '../utils/csvExport';
import GoogleCalendarSync from '../components/Dashboard/GoogleCalendarSync';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const { settings, updateSettings, subjects, modules, tasks, exportData, importData } = useStudyStore();
  const suggestionSettings = useAIStore((state) => state.suggestionSettings);
  const updateSuggestionSettings = useAIStore((state) => state.updateSuggestionSettings);
  const lastSuggestionTime = useAIStore((state) => state.lastSuggestionTime);
  
  // State for real functionality
  const [apiKey, setApiKey] = useState(settings.googleApiKey || '');
  const [groqApiKey, setGroqApiKey] = useState(settings.groqApiKey || '');
  const [tavilyApiKey, setTavilyApiKey] = useState(settings.tavilyApiKey || '');
  const [isSaved, setIsSaved] = useState(false);
  const [isGroqSaved, setIsGroqSaved] = useState(false);
  const [isTavilySaved, setIsTavilySaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showGroqKey, setShowGroqKey] = useState(false);
  const [showTavilyKey, setShowTavilyKey] = useState(false);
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

  const handleSaveGroqApiKey = () => {
    updateSettings({ groqApiKey: groqApiKey });
    setIsGroqSaved(true);
    setTimeout(() => setIsGroqSaved(false), 2000);
  };

  const handleSaveTavilyApiKey = () => {
    updateSettings({ tavilyApiKey: tavilyApiKey });
    setIsTavilySaved(true);
    setTimeout(() => setIsTavilySaved(false), 2000);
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
        { id: 'ai-suggestions', label: 'AI Suggestions', icon: Brain },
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
                        placeholder="AIza..."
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

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Groq API Key (ChatGroq)</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input 
                        type={showGroqKey ? "text" : "password"}
                        value={groqApiKey}
                        onChange={(e) => setGroqApiKey(e.target.value)}
                        placeholder="gsk_..."
                        className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-purple-500 focus:ring-4 focus:ring-purple-50 outline-none transition-all font-mono text-sm text-gray-800"
                      />
                      <button 
                        onClick={() => setShowGroqKey(!showGroqKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showGroqKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <button 
                      onClick={handleSaveGroqApiKey}
                      className={`px-6 py-2.5 rounded-lg font-medium text-white transition-all shadow-sm active:scale-95 ${isGroqSaved ? 'bg-green-600' : 'bg-purple-600 hover:bg-purple-700'}`}
                    >
                      {isGroqSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Required for AI Suggestions (uses Llama 3.1 8B Instant model).</p>
                  <p className="text-xs text-gray-500 mt-2">Required for AI Suggestions (uses Llama 3.1 8B Instant model).</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Tavily API Key (Web Search)</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input 
                        type={showTavilyKey ? "text" : "password"}
                        value={tavilyApiKey}
                        onChange={(e) => setTavilyApiKey(e.target.value)}
                        placeholder="tvly-..."
                        className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-cyan-500 focus:ring-4 focus:ring-cyan-50 outline-none transition-all font-mono text-sm text-gray-800"
                      />
                      <button 
                        onClick={() => setShowTavilyKey(!showTavilyKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showTavilyKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <button 
                      onClick={handleSaveTavilyApiKey}
                      className={`px-6 py-2.5 rounded-lg font-medium text-white transition-all shadow-sm active:scale-95 ${isTavilySaved ? 'bg-green-600' : 'bg-cyan-600 hover:bg-cyan-700'}`}
                    >
                      {isTavilySaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Required for active web search capabilities.</p>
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

      case 'ai-suggestions':
        return (
          <div className="max-w-3xl animate-in fade-in duration-500">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Brain className="w-6 h-6 text-indigo-600" />
                AI Suggestions
              </h2>
              <p className="text-sm text-gray-500">
                Configure your intelligent study suggestions powered by ChatGroq
              </p>
            </div>

            <div className="space-y-6">
              {/* Enable/Disable Suggestions */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-1">Enable AI Suggestions</h4>
                    <p className="text-xs text-gray-600">
                      Generate personalized study recommendations every hour
                    </p>
                  </div>
                  <button 
                    onClick={() => updateSuggestionSettings({ enabled: !suggestionSettings.enabled })}
                    className={`w-11 h-6 rounded-full transition-colors relative ${
                      suggestionSettings.enabled ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${
                      suggestionSettings.enabled ? 'left-6' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>

              {/* API Key Status */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-sm font-bold text-gray-900 mb-3">API Configuration</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-600">Groq API Key:</span>
                    <span className={`px-2 py-1 rounded ${
                      settings.groqApiKey 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {settings.groqApiKey ? '✓ Configured' : '✗ Not Set'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {settings.groqApiKey ? (
                      <>
                        API key is saved. Using model: <code className="bg-gray-100 px-1 py-0.5 rounded">llama-3.3-70b-versatile</code>
                      </>
                    ) : (
                      <>
                        Please set your Groq API key in <button onClick={() => setActiveTab('security')} className="text-indigo-600 hover:underline font-medium">Security Settings</button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Provider Selection */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-sm font-bold text-gray-900 mb-3">AI Provider</h4>
                <p className="text-xs text-gray-500 mb-4">Choose which AI model to use for generating suggestions</p>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => updateSuggestionSettings({ provider: 'groq' })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      suggestionSettings.provider === 'groq'
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-bold text-gray-900 mb-1">Groq</div>
                    <div className="text-xs text-gray-500">Llama 3.3 70B</div>
                    <div className="text-xs text-gray-400 mt-1">Fast, requires API key</div>
                  </button>
                  <button
                    onClick={() => updateSuggestionSettings({ provider: 'gemini' })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      suggestionSettings.provider === 'gemini'
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-bold text-gray-900 mb-1">Gemini</div>
                    <div className="text-xs text-gray-500">Gemini 2.0 Flash</div>
                    <div className="text-xs text-gray-400 mt-1">Google AI, uses env key</div>
                  </button>
                </div>
              </div>

              {/* Suggestion Settings */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-sm font-bold text-gray-900 mb-4">Suggestion Preferences</h4>
                
                <div className="space-y-4">
                  {/* Frequency */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-sm font-medium text-gray-900">Update Frequency</h5>
                      <p className="text-xs text-gray-500 mt-0.5">How often to generate new suggestions</p>
                    </div>
                    <div className="relative">
                      <select 
                        value={suggestionSettings.frequency}
                        onChange={(e) => updateSuggestionSettings({ frequency: parseInt(e.target.value) })}
                        className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg pl-4 pr-10 py-2 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <option value={1800000}>30 minutes</option>
                        <option value={3600000}>1 hour</option>
                        <option value={7200000}>2 hours</option>
                        <option value={14400000}>4 hours</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Max Suggestions */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-sm font-medium text-gray-900">Max Suggestions</h5>
                      <p className="text-xs text-gray-500 mt-0.5">Number of suggestions to display</p>
                    </div>
                    <div className="relative">
                      <select 
                        value={suggestionSettings.maxSuggestions}
                        onChange={(e) => updateSuggestionSettings({ maxSuggestions: parseInt(e.target.value) })}
                        className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg pl-4 pr-10 py-2 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <option value={3}>3 suggestions</option>
                        <option value={5}>5 suggestions</option>
                        <option value={7}>7 suggestions</option>
                        <option value={10}>10 suggestions</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Include Break Reminders */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      <h5 className="text-sm font-medium text-gray-900">Break Reminders</h5>
                      <p className="text-xs text-gray-500 mt-0.5">Suggest breaks after long study sessions</p>
                    </div>
                    <button 
                      onClick={() => updateSuggestionSettings({ 
                        includeBreakReminders: !suggestionSettings.includeBreakReminders 
                      })}
                      className={`w-11 h-6 rounded-full transition-colors relative ${
                        suggestionSettings.includeBreakReminders ? 'bg-indigo-600' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${
                        suggestionSettings.includeBreakReminders ? 'left-6' : 'left-1'
                      }`} />
                    </button>
                  </div>

                  {/* Include Hydration Reminders */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-sm font-medium text-gray-900">Hydration Reminders</h5>
                      <p className="text-xs text-gray-500 mt-0.5">Remind to stay hydrated during study</p>
                    </div>
                    <button 
                      onClick={() => updateSuggestionSettings({ 
                        includeHydrationReminders: !suggestionSettings.includeHydrationReminders 
                      })}
                      className={`w-11 h-6 rounded-full transition-colors relative ${
                        suggestionSettings.includeHydrationReminders ? 'bg-indigo-600' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${
                        suggestionSettings.includeHydrationReminders ? 'left-6' : 'left-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Info */}
              {lastSuggestionTime && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h5 className="text-sm font-medium text-blue-900">Last Updated</h5>
                      <p className="text-xs text-blue-700 mt-1">
                        Suggestions were last generated {new Date(lastSuggestionTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info Box */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  How It Works
                </h5>
                <ul className="text-xs text-gray-600 space-y-1.5">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 mt-0.5">•</span>
                    <span>AI analyzes your tasks, subjects, and study patterns</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 mt-0.5">•</span>
                    <span>Identifies overdue tasks, neglected subjects, and upcoming exams</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 mt-0.5">•</span>
                    <span>Generates personalized action items prioritized by urgency</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 mt-0.5">•</span>
                    <span>Falls back to rule-based suggestions if AI is unavailable</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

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
