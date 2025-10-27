import React, { useState } from 'react';
import { InterviewSession, QA } from '../types';
import { DownloadIcon, ChevronDownIcon, CheckCircleIcon, XCircleIcon, LinkIcon, ShareIcon } from './Icons';

// Explicitly declare jsPDF for TypeScript
declare const jspdf: any;

interface FeedbackScreenProps {
  session: InterviewSession;
  onStartNew: () => void;
}

const FeedbackItem: React.FC<{ qa: QA, index: number }> = ({ qa, index }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    if (!qa.feedback) return null;

    const getOptionClass = (option: string, qa: QA) => {
        const isCorrect = option === qa.correctAnswer;
        const isUserChoice = option === qa.userAnswer;

        if (isCorrect) return 'bg-green-500/20 text-green-300';
        if (isUserChoice) return 'bg-red-500/20 text-red-300';
        return 'bg-gray-900/50 text-gray-400';
    };

    const getIcon = (option: string, qa: QA) => {
        const isCorrect = option === qa.correctAnswer;
        const isUserChoice = option === qa.userAnswer;

        if (isCorrect) return <CheckCircleIcon className="h-5 w-5 text-green-400 flex-shrink-0" />;
        if (isUserChoice) return <XCircleIcon className="h-5 w-5 text-red-400 flex-shrink-0" />;
        return <div className="h-5 w-5 flex-shrink-0"></div>; // Placeholder for alignment
    };


    return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left p-4 flex justify-between items-center bg-gray-700/50 hover:bg-gray-700 transition-colors">
                <div className="flex items-start gap-3">
                    {qa.feedback.isCorrect ? <CheckCircleIcon className="h-6 w-6 text-green-400 mt-0.5" /> : <XCircleIcon className="h-6 w-6 text-red-400 mt-0.5" />}
                    <div>
                        <p className="font-semibold text-white">Question {index + 1}</p>
                        <p className="text-sm text-gray-400 truncate max-w-md md:max-w-xl">{qa.question}</p>
                    </div>
                </div>
                <ChevronDownIcon className={`h-6 w-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="p-6 space-y-6 border-t border-gray-700 animate-fade-in-down">
                    <p className="text-gray-300">{qa.question}</p>
                    <div className="space-y-2">
                        {qa.options.map(option => (
                             <div key={option} className={`flex items-center gap-3 p-3 rounded-md text-sm ${getOptionClass(option, qa)}`}>
                                {getIcon(option, qa)}
                                <span>{option}</span>
                            </div>
                        ))}
                    </div>
                    <div>
                        <h4 className="font-semibold text-cyan-300 mb-2">Explanation:</h4>
                        <div className="text-gray-300 bg-gray-900/50 p-3 rounded-md whitespace-pre-wrap">
                            {qa.feedback.explanation}
                        </div>
                    </div>
                    {qa.sources && qa.sources.length > 0 && (
                        <div>
                            <h4 className="font-semibold text-cyan-300 mb-2">Sources:</h4>
                            <ul className="space-y-2">
                                {qa.sources.map((source, i) => (
                                    <li key={i}>
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition-colors text-sm">
                                            <LinkIcon className="h-4 w-4 flex-shrink-0" />
                                            <span className="truncate">{source.title}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const FeedbackScreen: React.FC<FeedbackScreenProps> = ({ session, onStartNew }) => {
    const correctAnswers = session.qas.filter(qa => qa.feedback?.isCorrect).length;
    const totalQuestions = session.qas.length;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    const downloadPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text('Interview Feedback Report', 14, 22);
        
        doc.setFontSize(12);
        doc.text(`Role: ${session.role.name}`, 14, 32);
        doc.text(`Experience: ${session.experience.name}`, 14, 38);
        
        let y = 50;

        session.qas.forEach((qa, index) => {
            if (y > 250) {
                doc.addPage();
                y = 20;
            }
            
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            const qText = doc.splitTextToSize(`Q${index + 1}: ${qa.question}`, 180);
            doc.text(qText, 14, y);
            y += qText.length * 5 + 4;

            doc.setFont(undefined, 'normal');
            qa.options.forEach(opt => {
                let prefix = '( )';
                if (opt === qa.correctAnswer) prefix = '(\u2713)'; // Checkmark
                if (opt === qa.userAnswer && opt !== qa.correctAnswer) prefix = '(X)';

                const aText = doc.splitTextToSize(`${prefix} ${opt}`, 170);
                doc.text(aText, 20, y);
                y += aText.length * 5 + 2;
            });
            y += 6;


            if (qa.feedback) {
                if (y > 260) { doc.addPage(); y = 20; }
                doc.setFont(undefined, 'bold');
                doc.text('Explanation:', 14, y);
                y += 6;

                doc.setFont(undefined, 'normal');
                const explanationText = doc.splitTextToSize(qa.feedback.explanation, 180);
                doc.text(explanationText, 14, y);
                y += explanationText.length * 5;
            }

            if (qa.sources && qa.sources.length > 0) {
                if (y > 250) { doc.addPage(); y = 20; }
                doc.setFont(undefined, 'bold');
                doc.text('Sources:', 14, y);
                y += 6;

                doc.setFont(undefined, 'normal');
                doc.setTextColor(0, 0, 255); // Blue for links
                qa.sources.forEach(source => {
                    if (y > 270) { doc.addPage(); y = 20; }
                    const sourceText = doc.splitTextToSize(`${source.title}`, 180);
                    // Use textWithLink for clickable URLs in the PDF
                    doc.textWithLink(sourceText[0], 14, y, { url: source.uri });
                    y += sourceText.length * 5 + 2;
                });
                doc.setTextColor(0, 0, 0); // Reset color
                y += 4;
           }
           y += 10;
        });
        
        doc.save(`interview-feedback-${session.role.id}.pdf`);
    };

    const handleShare = async () => {
        const shareData = {
            title: 'My AI Interview Result!',
            text: `I just scored ${score}% on my ${session.role.name} (${session.experience.name}) mock interview! Practice with AI IT Interview Prep.`,
            url: window.location.href
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                alert('Sharing is not supported on this browser.');
            }
        } catch (error) {
            console.error('Error sharing:', error);
        }
    };


  return (
    <div className="flex flex-col h-full animate-fade-in">
        <div className="p-6 border-b border-gray-700">
            <h2 className="text-2xl font-bold text-white">Interview Complete!</h2>
            <p className="text-gray-400">You scored <span className="font-bold text-cyan-400">{score}%</span> ({correctAnswers}/{totalQuestions} correct) for the {session.role.name} interview.</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {session.qas.map((qa, index) => (
                <FeedbackItem key={index} qa={qa} index={index} />
            ))}
        </div>
        
        <div className="p-6 border-t border-gray-700 bg-gray-800/80 backdrop-blur-sm flex flex-col sm:flex-row gap-4 justify-end flex-wrap">
             <button
                onClick={handleShare}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-full transition-colors duration-200 inline-flex items-center justify-center gap-2"
            >
                <ShareIcon className="h-5 w-5" />
                Share
            </button>
            <button
                onClick={downloadPDF}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-full transition-colors duration-200 inline-flex items-center justify-center gap-2"
            >
                <DownloadIcon className="h-5 w-5" />
                Download PDF
            </button>
            <button
                onClick={onStartNew}
                className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-6 rounded-full transition-colors duration-200"
            >
                Start New Interview
            </button>
        </div>
    </div>
  );
};

export default FeedbackScreen;