
import React, { useState } from 'react';
import { LEADERBOARD_DATA } from '../constants';
import { JOB_ROLES } from '../constants';
import { TrophyIcon } from './Icons';

const Leaderboard: React.FC = () => {
    const [selectedRole, setSelectedRole] = useState(JOB_ROLES[0].id);
    const data = LEADERBOARD_DATA[selectedRole] || [];

    return (
        <aside className="w-full md:w-80 lg:w-96 bg-gray-900/50 border-r border-gray-800 p-6 flex-shrink-0">
            <div className="flex items-center gap-3 mb-6">
                <TrophyIcon className="h-7 w-7 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Leaderboard</h2>
            </div>

            <div className="mb-6">
                <select 
                    value={selectedRole} 
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                >
                    {JOB_ROLES.filter(role => LEADERBOARD_DATA[role.id]).map(role => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                </select>
            </div>

            <ul className="space-y-4">
                {data.map((entry, index) => (
                    <li key={entry.name} className="flex items-center gap-4 p-3 bg-gray-800/60 rounded-lg transition-transform hover:scale-105 hover:bg-gray-800">
                        <span className="text-lg font-bold text-gray-400">{index + 1}</span>
                        <img src={entry.avatarUrl} alt={entry.name} className="h-12 w-12 rounded-full border-2 border-gray-600" />
                        <div className="flex-1">
                            <p className="font-semibold text-white">{entry.name}</p>
                            <p className="text-sm text-gray-400">{entry.role}</p>
                        </div>
                        <span className="font-bold text-lg text-cyan-400">{entry.score}</span>
                    </li>
                ))}
            </ul>
        </aside>
    );
};

export default Leaderboard;
