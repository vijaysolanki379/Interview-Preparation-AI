
import React, { useState } from 'react';
import { JobRole, ExperienceLevel } from '../types';
import { JOB_ROLES, EXPERIENCE_LEVELS } from '../constants';
import { ChevronRightIcon } from './Icons';

interface RoleSelectionScreenProps {
  onStart: (role: JobRole, experience: ExperienceLevel) => void;
}

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({ onStart }) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(JOB_ROLES[0]?.id || null);
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(EXPERIENCE_LEVELS[0]?.id || null);

  const handleStart = () => {
    const role = JOB_ROLES.find(r => r.id === selectedRoleId);
    const experience = EXPERIENCE_LEVELS.find(e => e.id === selectedExperienceId);
    if (role && experience) {
      onStart(role, experience);
    }
  };

  return (
    <div className="flex flex-col h-full p-6 sm:p-10 justify-center animate-fade-in">
        <div className="max-w-3xl mx-auto w-full">
            <h2 className="text-3xl font-bold text-center text-white mb-2">Start Your Mock Interview</h2>
            <p className="text-center text-gray-400 mb-10">Select your role and experience level to begin.</p>
            
            <div className="space-y-8">
                <div>
                    <h3 className="text-lg font-semibold text-cyan-300 mb-4">Choose a Job Role</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {JOB_ROLES.map((role) => (
                            <button
                                key={role.id}
                                onClick={() => setSelectedRoleId(role.id)}
                                className={`p-4 rounded-lg text-center transition-all duration-200 flex flex-col items-center gap-2 border-2 ${
                                    selectedRoleId === role.id 
                                    ? 'bg-cyan-500/20 border-cyan-400 scale-105 shadow-lg shadow-cyan-500/10' 
                                    : 'bg-gray-700/50 border-gray-600 hover:bg-gray-700 hover:border-gray-500'
                                }`}
                            >
                                <role.icon className="h-7 w-7 mb-1" />
                                <span className="font-medium">{role.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-cyan-300 mb-4">Select Experience Level</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {EXPERIENCE_LEVELS.map((level) => (
                            <button
                                key={level.id}
                                onClick={() => setSelectedExperienceId(level.id)}
                                className={`p-4 rounded-lg text-left transition-all duration-200 border-2 ${
                                    selectedExperienceId === level.id 
                                    ? 'bg-cyan-500/20 border-cyan-400 scale-105 shadow-lg shadow-cyan-500/10' 
                                    : 'bg-gray-700/50 border-gray-600 hover:bg-gray-700 hover:border-gray-500'
                                }`}
                            >
                                <p className="font-semibold text-white">{level.name}</p>
                                <p className="text-sm text-gray-400">{level.description}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-12 text-center">
                <button
                    onClick={handleStart}
                    disabled={!selectedRoleId || !selectedExperienceId}
                    className="bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-10 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/20 inline-flex items-center gap-2"
                >
                    Start Interview
                    <ChevronRightIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    </div>
  );
};

export default RoleSelectionScreen;
