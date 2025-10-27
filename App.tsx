import React, { useState, useCallback, useEffect } from 'react';
import { JobRole, ExperienceLevel, AppState, InterviewSession, QA, User } from './types';
import RoleSelectionScreen from './components/RoleSelectionScreen';
import InterviewScreen from './components/InterviewScreen';
import FeedbackScreen from './components/FeedbackScreen';
import Leaderboard from './components/Leaderboard';
import LoginScreen from './components/LoginScreen';
import { BrainCircuitIcon, LogOutIcon } from './components/Icons';
import { onAuthStateChanged, signOutUser } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [appState, setAppState] = useState<AppState>('login');
  const [selectedRole, setSelectedRole] = useState<JobRole | null>(null);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceLevel | null>(null);
  const [interviewSession, setInterviewSession] = useState<InterviewSession | null>(null);

  // Mock auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged((user) => {
      if (user) {
        setUser(user);
        setAppState('role_selection');
      } else {
        setUser(null);
        setAppState('login');
      }
    });
    // In a real app, you'd return unsubscribe, but for this mock, it does nothing.
    return () => {};
  }, []);


  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setAppState('role_selection');
  };

  const handleLogout = async () => {
    await signOutUser();
    setUser(null);
    setAppState('login');
    // Reset all other states
    setSelectedRole(null);
    setSelectedExperience(null);
    setInterviewSession(null);
  };

  const startInterview = useCallback((role: JobRole, experience: ExperienceLevel) => {
    setSelectedRole(role);
    setSelectedExperience(experience);
    setInterviewSession({
      role: role,
      experience: experience,
      qas: [],
      startTime: new Date(),
    });
    setAppState('interview');
  }, []);

  const endInterview = useCallback((finalQAs: QA[]) => {
    if (interviewSession) {
      setInterviewSession({
        ...interviewSession,
        qas: finalQAs,
        endTime: new Date(),
      });
    }
    setAppState('feedback');
  }, [interviewSession]);

  const startNewInterview = useCallback(() => {
    setSelectedRole(null);
    setSelectedExperience(null);
    setInterviewSession(null);
    setAppState('role_selection');
  }, []);

  const handleGoHome = startNewInterview;

  const renderContent = () => {
    if (!user) {
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    switch (appState) {
      case 'interview':
        if (selectedRole && selectedExperience && interviewSession) {
          return (
            <InterviewScreen
              role={selectedRole}
              experience={selectedExperience}
              session={interviewSession}
              onEndInterview={endInterview}
            />
          );
        }
        return null;
      case 'feedback':
        if (interviewSession) {
          return <FeedbackScreen session={interviewSession} onStartNew={startNewInterview} />;
        }
        return null;
       case 'login':
         return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
      case 'role_selection':
      default:
        return <RoleSelectionScreen onStart={startInterview} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col md:flex-row">
      <Leaderboard />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col">
        <header className="flex items-center justify-between mb-8">
            <button
                onClick={appState !== 'role_selection' && appState !== 'login' ? handleGoHome : undefined}
                disabled={appState === 'role_selection' || appState === 'login'}
                className="flex items-center gap-3 group disabled:cursor-default"
                aria-label="Go to Home"
            >
                <BrainCircuitIcon className="h-8 w-8 text-cyan-400 group-hover:scale-110 transition-transform duration-300" />
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">AI IT Interview Prep</h1>
            </button>
             {user && (
                <div className="flex items-center gap-4">
                    <img src={user.avatarUrl} alt={user.name} className="h-10 w-10 rounded-full border-2 border-cyan-400" />
                    <button 
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition-colors"
                        title="Logout"
                    >
                        <LogOutIcon className="h-6 w-6" />
                    </button>
                </div>
            )}
        </header>
        <div className="flex-1 bg-gray-800/50 border border-gray-700 rounded-2xl shadow-2xl shadow-black/20 overflow-hidden">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;