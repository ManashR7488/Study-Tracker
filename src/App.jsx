import { BrowserRouter, Route, Routes } from 'react-router-dom';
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


function App() {
  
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