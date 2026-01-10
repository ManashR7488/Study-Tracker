import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Subjects from './pages/Subjects';
import Modules from './pages/Modules';
import Sessions from './pages/Sessions';
import Calendar from './pages/Calendar';
import Today from './pages/Today';
import Chat from './pages/Chat';
import Settings from './pages/Settings';
import Layout from './components/Layout/Layout';
import { Navigate } from 'react-router-dom';
import { useAIStore } from './store/useAIStore';
import { useStudyStore } from './store/useStudyStore';
import { generateSuggestions, getSuggestionConfig } from './agent/suggestionAgent';
import { generateRuleBasedSuggestions } from './utils/suggestionEngine';
import { 
  requestNotificationPermission, 
  showSuggestionBatch, 
  canShowNotifications 
} from './utils/notificationHelper';


function App() {
  const suggestionSettings = useAIStore((state) => state.suggestionSettings);
  const setSuggestions = useAIStore((state) => state.setSuggestions);
  const setSuggestionLoading = useAIStore((state) => state.setSuggestionLoading);
  const lastSuggestionTime = useAIStore((state) => state.lastSuggestionTime);
  const { userPreferences } = useStudyStore();

  // Request notification permission on mount
  useEffect(() => {
    if (userPreferences.notificationsEnabled) {
      requestNotificationPermission().then((permission) => {
        // console.log(`🔔 Notification permission: ${permission}`);
      });
    }
  }, [userPreferences.notificationsEnabled]);

  // Hourly suggestion generation
  useEffect(() => {
    // Function to generate suggestions
    const fetchSuggestions = async () => {
      if (!suggestionSettings.enabled) {
        // console.log('📭 Suggestions disabled in settings');
        return;
      }

      // Check if enough time has passed since last generation
      if (lastSuggestionTime) {
        const timeSinceLastGeneration = Date.now() - new Date(lastSuggestionTime).getTime();
        if (timeSinceLastGeneration < suggestionSettings.frequency) {
          // console.log('⏱️ Too soon for new suggestions');
          return;
        }
      }

      // console.log('🤖 Generating suggestions...');
      setSuggestionLoading(true);

      try {
        // Try AI-powered suggestions first
        const { apiKey, provider } = getSuggestionConfig();
        
        if (apiKey || provider === 'gemini') {
          // console.log(`✨ Using ${provider === 'gemini' ? 'Gemini' : 'Groq'} for suggestions`);
          const suggestions = await generateSuggestions(apiKey, provider);
          setSuggestions(suggestions);
          
          // Show notifications if enabled
          if (userPreferences.notificationsEnabled && canShowNotifications()) {
            const filteredSuggestions = suggestions.filter(s => {
              const typeMap = {
                break: 'breaks',
                hydration: 'breaks',
                meal: 'meals',
                sleep: 'sleep',
                exam: 'exams',
                overdue: 'deadlines',
              };
              const notifType = typeMap[s.type];
              return notifType ? userPreferences.notificationTypes[notifType] : false;
            });
            
            if (filteredSuggestions.length > 0) {
              showSuggestionBatch(filteredSuggestions, null, 2); // Show max 2 notifications
            }
          }
        } else {
          // console.log('📋 No API key configured, using rule-based suggestions');
          // Fallback to rule-based suggestions
          const studyData = useStudyStore.getState();
          const today = new Date().toISOString().split('T')[0];
          const suggestions = generateRuleBasedSuggestions(studyData, today);
          setSuggestions(suggestions);
        }
      } catch (error) {
        console.error('❌ Suggestion generation failed:', error.message);
        
        // Fallback to rule-based suggestions on error
        try {
          const studyData = useStudyStore.getState();
          const today = new Date().toISOString().split('T')[0];
          const suggestions = generateRuleBasedSuggestions(studyData, today);
          setSuggestions(suggestions);
        } catch (fallbackError) {
          console.error('❌ Fallback suggestions also failed:', fallbackError);
          setSuggestions([]);
        }
      } finally {
        setSuggestionLoading(false);
      }
    };

    // Generate suggestions on mount
    fetchSuggestions();

    // Set up interval for periodic generation
    const intervalId = setInterval(fetchSuggestions, suggestionSettings.frequency);

    // Cleanup interval on unmount
    return () => {
      // console.log('🛑 Clearing suggestion interval');
      clearInterval(intervalId);
    };
  }, [suggestionSettings.enabled, suggestionSettings.frequency, lastSuggestionTime, setSuggestions, setSuggestionLoading, userPreferences.notificationsEnabled, userPreferences.notificationTypes]);
  
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="modules" element={<Modules />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="today" element={<Today />} />
          <Route path="chat" element={<Chat />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;