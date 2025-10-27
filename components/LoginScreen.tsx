import React, { useState } from 'react';
import { User } from '../types';
import { signInWithGoogle } from '../services/authService';
import { GoogleIcon, BrainCircuitIcon } from './Icons';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        setIsLoading(true);
        try {
            const user = await signInWithGoogle();
            onLoginSuccess(user);
        } catch (error) {
            console.error("Login failed:", error);
            // In a real app, you would show an error message to the user.
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-6 sm:p-10 justify-center items-center text-center animate-fade-in">
            <div className="max-w-md">
                <BrainCircuitIcon className="h-16 w-16 text-cyan-400 mx-auto mb-6" />
                <h2 className="text-4xl font-bold text-white mb-3">Welcome to AI Interview Prep</h2>
                <p className="text-lg text-gray-400 mb-10">
                    Practice for your next technical interview with AI-powered questions and feedback. Please sign in to continue.
                </p>

                <button
                    onClick={handleLogin}
                    disabled={isLoading}
                    className="bg-white text-gray-800 font-semibold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-cyan-400/30 inline-flex items-center gap-4 disabled:opacity-70 disabled:cursor-wait"
                >
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
                            <span>Signing in...</span>
                        </>
                    ) : (
                        <>
                            <GoogleIcon className="h-6 w-6" />
                            <span>Sign in with Google</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default LoginScreen;
