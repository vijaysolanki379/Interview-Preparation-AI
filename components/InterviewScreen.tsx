import React, { useState, useEffect, useCallback, useRef } from 'react';
import { JobRole, ExperienceLevel, InterviewSession, QA, GroundingSource } from '../types';
import { generateQuestion, evaluateAnswerStream } from '../services/geminiService';
import { StopCircleIcon, ChevronRightIcon } from './Icons';

interface GeneratedQuestion {
    question: string;
    options: string[];
    correctAnswer: string;
}

type NextQuestionPayload = {
    questionData: GeneratedQuestion;
    sources: GroundingSource[] | undefined;
} | null;


// Fix: Define the missing InterviewScreenProps interface.
interface InterviewScreenProps {
  role: JobRole;
  experience: ExperienceLevel;
  session: InterviewSession;
  onEndInterview: (qas: QA[]) => void;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1 p-2">
        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
    </div>
);

const InterviewScreen: React.FC<InterviewScreenProps> = ({ role, experience, onEndInterview }) => {
  const [qas, setQas] = useState<QA[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [currentSources, setCurrentSources] = useState<GroundingSource[] | undefined>(undefined);
  const [nextQuestionPayload, setNextQuestionPayload] = useState<NextQuestionPayload>(null);
  const [uiState, setUiState] = useState<'loading_question' | 'question_ready' | 'evaluating' | 'feedback_ready'>('loading_question');
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<QA['feedback'] | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const isPrefetchingRef = useRef(false);
  const MAX_QUESTIONS = 5;

  const prefetchNextQuestion = useCallback(async (history: QA[]) => {
    if (history.length >= MAX_QUESTIONS -1 || isPrefetchingRef.current) {
        return;
    }
    isPrefetchingRef.current = true;
    const result = await generateQuestion(role, experience, history);
    if (result.questionData) {
        setNextQuestionPayload({ questionData: result.questionData, sources: result.sources });
    }
    isPrefetchingRef.current = false;
  }, [role, experience]);


  const fetchCurrentQuestion = useCallback(async () => {
    setUiState('loading_question');
    const result = await generateQuestion(role, experience, qas);
    if (result.questionData) {
        setCurrentQuestion(result.questionData);
        setCurrentSources(result.sources);
        setUiState('question_ready');
        // Prefetch the next question now that we have the current one
        const tempHistory = [...qas, { question: result.questionData.question, options: [], correctAnswer: '', userAnswer: '', feedback: null }];
        prefetchNextQuestion(tempHistory);
    } else {
        setCurrentQuestion({ question: "I'm having trouble thinking of a question right now. Let's end the interview.", options: [], correctAnswer: '' });
        setUiState('question_ready');
    }
  }, [role, experience, qas, prefetchNextQuestion]);

  useEffect(() => {
    fetchCurrentQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [qas, uiState, currentQuestion, feedback]);

  const handleAnswerSelect = async (answer: string) => {
    if (selectedAnswer || !currentQuestion) return;

    setSelectedAnswer(answer);
    setUiState('evaluating');
    
    // Initialize feedback state immediately for better UI response
    setFeedback({ isCorrect: answer === currentQuestion.correctAnswer, explanation: '' });

    const onStream = (chunk: string) => {
        setFeedback(prev => prev ? { ...prev, explanation: prev.explanation + chunk } : null);
    };

    const feedbackResult = await evaluateAnswerStream(currentQuestion.question, answer, currentQuestion.correctAnswer, onStream);
    
    if (feedbackResult) {
        const newQA: QA = {
          question: currentQuestion.question,
          options: currentQuestion.options,
          correctAnswer: currentQuestion.correctAnswer,
          userAnswer: answer,
          feedback: feedbackResult,
          sources: currentSources,
        };
        setQas(prevQas => [...prevQas, newQA]);
    }
    setUiState('feedback_ready');
  };

  const handleNext = () => {
    if (qas.length >= MAX_QUESTIONS) {
        onEndInterview(qas);
        return;
    } 
    
    setSelectedAnswer(null);
    setFeedback(null);
    
    if (nextQuestionPayload) {
        setCurrentQuestion(nextQuestionPayload.questionData);
        setCurrentSources(nextQuestionPayload.sources);
        setNextQuestionPayload(null);
        setUiState('question_ready');
        const tempHistory = [...qas, { question: nextQuestionPayload.questionData.question, options: [], correctAnswer: '', userAnswer: '', feedback: null }];
        prefetchNextQuestion(tempHistory);
    } else {
        fetchCurrentQuestion();
    }
  }

  const getButtonClass = (option: string) => {
    if (uiState !== 'evaluating' && uiState !== 'feedback_ready') {
        return 'bg-gray-700/50 border-gray-600 hover:bg-gray-700 hover:border-gray-500';
    }
    if (option === currentQuestion?.correctAnswer) {
        return 'bg-green-500/30 border-green-500 scale-105';
    }
    if (option === selectedAnswer) {
        return 'bg-red-500/30 border-red-500';
    }
    return 'bg-gray-700/50 border-gray-600 opacity-50';
  };

  return (
    <div className="flex flex-col h-full bg-gray-800">
        <div className="p-4 border-b border-gray-700 bg-gray-800/80 backdrop-blur-sm flex justify-between items-center">
            <div>
                <h2 className="text-xl font-semibold text-white">Interview in Progress</h2>
                <p className="text-sm text-gray-400">{role.name} - {experience.name}</p>
            </div>
            <button
                onClick={() => onEndInterview(qas)}
                className="p-2 bg-red-500/80 rounded-full text-white hover:bg-red-600 transition-all transform hover:scale-110"
                title="End Interview"
            >
                <StopCircleIcon className="h-6 w-6" />
            </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="text-center font-semibold text-gray-400">
                Question {Math.min(qas.length + 1, MAX_QUESTIONS)} of {MAX_QUESTIONS}
            </div>

            {uiState === 'loading_question' && <TypingIndicator />}
            
            {currentQuestion && uiState !== 'loading_question' && (
                 <div className="p-4 rounded-lg bg-gray-900/50 self-start w-full animate-fade-in text-center">
                    <p className="text-lg text-white">{currentQuestion.question}</p>
                </div>
            )}

            {currentQuestion && currentQuestion.options.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {currentQuestion.options.map((option, index) => (
                         <button
                            key={index}
                            onClick={() => handleAnswerSelect(option)}
                            disabled={!!selectedAnswer}
                            style={{ animationDelay: `${index * 100}ms` }}
                            className={`p-4 rounded-lg text-left transition-all duration-300 border-2 w-full animate-fade-in-up ${getButtonClass(option)} ${!selectedAnswer ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                            <p className="font-medium text-white">{option}</p>
                        </button>
                    ))}
                </div>
            )}
            
            {uiState === 'evaluating' && <TypingIndicator />}

            {feedback && (
                <div className="p-4 mt-4 rounded-lg bg-gray-900/50 border border-gray-700 animate-fade-in">
                    <h3 className={`font-semibold text-lg mb-2 ${feedback.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                        {feedback.isCorrect ? 'Correct!' : 'Not Quite'}
                    </h3>
                    <p className="text-gray-300 whitespace-pre-wrap">{feedback.explanation}</p>
                </div>
            )}
            <div ref={chatEndRef} />
        </div>

        <div className="p-4 border-t border-gray-700 bg-gray-800/80 backdrop-blur-sm">
            {uiState === 'feedback_ready' && (
                <div className="flex justify-end">
                    <button
                        onClick={handleNext}
                        className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/20 inline-flex items-center gap-2"
                    >
                        {qas.length >= MAX_QUESTIONS ? 'Finish & View Feedback' : 'Next Question'}
                        <ChevronRightIcon className="h-5 w-5" />
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

export default InterviewScreen;