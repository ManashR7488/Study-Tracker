import { useState, useEffect } from 'react';
import { Calendar, RefreshCw, Link, Unlink, CheckCircle, XCircle, Clock, ChevronDown } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { 
  initGoogleClient, 
  signInToGoogle, 
  isSignedIn,
  getStoredConnectionStatus
} from '../../utils/googleCalendarAuth';

export default function GoogleCalendarSync() {
  const [statusMessage, setStatusMessage] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const {
    googleCalendarConnected,
    lastSyncTime,
    syncInProgress,
    syncProgress,
    availableCalendars,
    selectedCalendarId,
    setGoogleCalendarConnected,
    setSelectedCalendarId,
    fetchCalendarList,
    syncToGoogleCalendar,
    fetchFromGoogleCalendar,
    disconnectGoogleCalendar,
  } = useStudyStore();

  // Initialize Google API client on mount
  useEffect(() => {
    const init = async () => {
      setIsInitializing(true);
      const result = await initGoogleClient();
      
      if (result.success) {
        // Check if user is already signed in
        const signedIn = isSignedIn();
        setGoogleCalendarConnected(signedIn);
      } else {
        setStatusMessage({ 
          type: 'error', 
          text: result.error || 'Failed to initialize Google Calendar API' 
        });
      }
      
      setIsInitializing(false);
    };

    init();
  }, [setGoogleCalendarConnected]);

  // Fetch calendar list when connected
  useEffect(() => {
    const loadCalendars = async () => {
      if (googleCalendarConnected && availableCalendars.length === 0) {
        await fetchCalendarList();
      }
    };
    
    loadCalendars();
  }, [googleCalendarConnected, availableCalendars.length, fetchCalendarList]);

  const handleConnect = async () => {
    setStatusMessage(null);
    const result = await signInToGoogle();
    
    if (result.success) {
      setGoogleCalendarConnected(true);
      // Fetch available calendars after connecting
      await fetchCalendarList();
      setStatusMessage({ type: 'success', text: 'Connected to Google Calendar!' });
      setTimeout(() => setStatusMessage(null), 3000);
    } else {
      setStatusMessage({ type: 'error', text: result.error });
    }
  };

  const handleDisconnect = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to disconnect from Google Calendar? This will not delete any synced events.'
    );
    
    if (!confirmed) return;

    const result = await disconnectGoogleCalendar();
    
    if (result.success) {
      setStatusMessage({ type: 'success', text: 'Disconnected from Google Calendar' });
      setTimeout(() => setStatusMessage(null), 3000);
    } else {
      setStatusMessage({ type: 'error', text: result.error });
    }
  };

  const handlePushToGoogle = async () => {
    setStatusMessage(null);
    const result = await syncToGoogleCalendar();
    
    if (result.success) {
      setStatusMessage({ 
        type: 'success', 
        text: `Successfully synced ${result.synced} item(s) to Google Calendar!` 
      });
      setTimeout(() => setStatusMessage(null), 5000);
    } else {
      setStatusMessage({ type: 'error', text: result.error });
    }
  };

  const handleFetchFromGoogle = async () => {
    setStatusMessage(null);
    const result = await fetchFromGoogleCalendar();
    
    if (result.success) {
      const totalChanges = (result.imported || 0) + (result.updated || 0) + (result.deleted || 0);
      if (totalChanges === 0) {
        setStatusMessage({ 
          type: 'info', 
          text: 'No changes found in Google Calendar' 
        });
      } else {
        const parts = [];
        if (result.imported > 0) parts.push(`${result.imported} imported`);
        if (result.updated > 0) parts.push(`${result.updated} updated`);
        if (result.deleted > 0) parts.push(`${result.deleted} deleted`);
        
        setStatusMessage({ 
          type: 'success', 
          text: `Successfully synced: ${parts.join(', ')}!` 
        });
      }
      setTimeout(() => setStatusMessage(null), 5000);
    } else {
      setStatusMessage({ type: 'error', text: result.error });
    }
  };

  const formatLastSyncTime = (timestamp) => {
    if (!timestamp) return 'Never';
    
    const now = new Date();
    const syncTime = new Date(timestamp);
    const diffMs = now - syncTime;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
        <span className="ml-2 text-gray-600">Initializing Google Calendar...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Connection Status Section */}
      <div className="bg-gray-50 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {googleCalendarConnected ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-700">Connected to Google Calendar</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-gray-400" />
                <span className="font-medium text-gray-600">Not Connected</span>
              </>
            )}
          </div>
          
          {googleCalendarConnected ? (
            <button
              onClick={handleDisconnect}
              disabled={syncInProgress}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Unlink className="w-4 h-4" />
              Disconnect
            </button>
          ) : (
            <button
              onClick={handleConnect}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors text-sm font-medium"
            >
              <Link className="w-4 h-4" />
              Connect
            </button>
          )}
        </div>
        
        {googleCalendarConnected && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Last synced: {formatLastSyncTime(lastSyncTime)}</span>
          </div>
        )}
      </div>

      {/* Calendar Selection */}
      {googleCalendarConnected && availableCalendars.length > 0 && (
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Calendar to Sync
          </label>
          <div className="relative">
            <select
              value={selectedCalendarId}
              onChange={(e) => setSelectedCalendarId(e.target.value)}
              disabled={syncInProgress}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {availableCalendars.map((calendar) => (
                <option key={calendar.id} value={calendar.id}>
                  {calendar.summary} {calendar.primary ? '(Primary)' : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Events and tasks will be synced with the selected calendar
          </p>
        </div>
      )}

      {/* Sync Actions Section */}
      {googleCalendarConnected && (
        <div className="space-y-3">
          <button
            onClick={handlePushToGoogle}
            disabled={syncInProgress}
            className="w-full flex items-center justify-center gap-3 bg-blue-50 hover:bg-blue-100 text-blue-700 py-3 px-4 rounded-xl transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {syncInProgress && syncProgress.total > 0 ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Pushing to Google Calendar ({syncProgress.current}/{syncProgress.total})
              </>
            ) : (
              <>
                <Calendar className="w-5 h-5" />
                Push to Google Calendar
              </>
            )}
          </button>
          
          <button
            onClick={handleFetchFromGoogle}
            disabled={syncInProgress}
            className="w-full flex items-center justify-center gap-3 bg-green-50 hover:bg-green-100 text-green-700 py-3 px-4 rounded-xl transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {syncInProgress && syncProgress.total === 0 && syncProgress.message ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Fetching from Google Calendar...
              </>
            ) : (
              <>
                <RefreshCw className="w-5 h-5" />
                Fetch from Google Calendar
              </>
            )}
          </button>

          {/* Sync Progress Message */}
          {syncInProgress && syncProgress.message && (
            <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg">
              {syncProgress.message}
            </div>
          )}
        </div>
      )}

      {/* Status Message */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-sm ${
            statusMessage.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : statusMessage.type === 'error'
              ? 'bg-red-50 text-red-800 border border-red-200'
              : 'bg-blue-50 text-blue-800 border border-blue-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Help Text */}
      {!googleCalendarConnected && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-800">
            ℹ️ Connect your Google Calendar to sync events and tasks. Your data will remain private and 
            you can disconnect at any time.
          </p>
        </div>
      )}
    </div>
  );
}
