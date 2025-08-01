import React, { useState, useEffect, useRef } from 'react';
import { Clock, CheckCircle, XCircle, HelpCircle, Target, Award, BarChart2, PieChart, BookOpen, Eye, Sparkles, BrainCircuit, Calculator as CalculatorIcon, Move, ArrowLeft, Flag, Loader } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import './App.css'; // Assuming you have a CSS file for styles
import './index.css'; // Import your custom styles

// --- ALL QUESTIONS DATA ---
// Data is now generated programmatically for placeholder content.
const ALL_QUESTIONS = Array.from({ length: 65 }, (_, i) => {
    const topics = ['Math', 'Science', 'Literature', 'Geography', 'General Knowledge'];
    return {
        topic: topics[i % topics.length],
        type: i % 3 === 0 ? 'numerical' : 'mcq',
        text: `Sample Question ${i + 1}?`,
        options: i % 3 !== 0 ? [`Option A${i}`, `Option B${i}`, `Option C${i}`, `Option D${i}`] : [],
        answer: i % 3 === 0 ? `${(i + 1) * 2}` : `Option A${i}`,
    };
});


// --- HELPER FUNCTIONS ---
const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => v < 10 ? '0' + v : v).filter((v,i) => v !== '00' || i > 0).join(':') || '0:00';
};

// --- COMPONENTS ---
// Scientific Calculator Component
const ScientificCalculator = ({ onClose }) => {
    const [input, setInput] = useState('');
    const [result, setResult] = useState('0');
    const [isRadians, setIsRadians] = useState(false);
    const [memory, setMemory] = useState(0);

    const calcRef = useRef(null);
    const dragInfo = useRef({ isDragging: false, startX: 0, startY: 0, dx: 0, dy: 0 });

    const handleMouseDown = (e) => {
        if (e.target.id === 'draggable-header') {
            dragInfo.current.isDragging = true;
            dragInfo.current.startX = e.clientX - dragInfo.current.dx;
            dragInfo.current.startY = e.clientY - dragInfo.current.dy;
        }
    };

    const handleMouseMove = (e) => {
        if (dragInfo.current.isDragging) {
            const dx = e.clientX - dragInfo.current.startX;
            const dy = e.clientY - dragInfo.current.startY;
            dragInfo.current.dx = dx;
            dragInfo.current.dy = dy;
            calcRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
        }
    };

    const handleMouseUp = () => {
        dragInfo.current.isDragging = false;
    };

    useEffect(() => {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const factorial = (n) => {
        if (n < 0) return NaN;
        if (n === 0) return 1;
        let res = 1;
        for (let i = 2; i <= n; i++) res *= i;
        return res;
    };

    const processExpression = (expr) => {
        let processed = expr
            .replace(/(\d+)!/g, (_, n) => `factorial(${n})`)
            .replace(/√/g, 'Math.sqrt')
            .replace(/log₂/g, 'Math.log2')
            .replace(/log/g, 'Math.log10')
            .replace(/ln/g, 'Math.log')
            .replace(/π/g, 'Math.PI')
            .replace(/e/g, 'Math.E')
            .replace(/\^/g, '**');

        const trigFuncs = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh'];
        trigFuncs.forEach(f => {
            const regex = new RegExp(`${f}\\(`, 'g');
            processed = processed.replace(regex, `Math.${f}(`);
        });

        if (!isRadians) {
            trigFuncs.slice(0, 3).forEach(f => {
                const regex = new RegExp(`Math\\.${f}\\(([^)]+)\\)`, 'g');
                processed = processed.replace(regex, `Math.${f}(($1) * Math.PI / 180)`);
            });
        }
        return processed;
    };

    const handleButtonClick = (value) => {
        if (result === 'Error') {
            setResult('0');
            setInput('');
        }

        switch (value) {
            case 'C':
                setInput('');
                setResult('0');
                break;
            case '←':
                setInput(input.slice(0, -1));
                break;
            case '=':
                try {
                    const finalExpression = processExpression(input);
                    const evalResult = new Function('factorial', 'return ' + finalExpression)(factorial);
                    setResult(evalResult.toString());
                } catch (e) {
                    setResult('Error');
                }
                break;
            case '±':
                setInput(prev => `(-1*(${prev}))`);
                break;
            case 'MC': setMemory(0); break;
            case 'MR': setInput(input + memory.toString()); break;
            case 'MS': setMemory(parseFloat(result) || 0); break;
            case 'M+': setMemory(memory + (parseFloat(result) || 0)); break;
            case 'M-': setMemory(memory - (parseFloat(result) || 0)); break;
            case 'n!': setInput(prev => `${prev}!`); break;
            default:
                setInput(input + value);
        }
    };
    
    const btnMap = {
        "x^y": "^", "x³": "^3", "x²": "^2", "e^x": "e^", "10^x": "10^",
        "sin⁻¹": "asin(", "cos⁻¹": "acos(", "tan⁻¹": "atan(",
        "sinh⁻¹": "asinh(", "cosh⁻¹": "acosh(", "tanh⁻¹": "atanh(",
        "³√x": "^(1/3)", "ʸ√x": "^(1/", "|x|": "Math.abs(",
        "/": "/", "*": "*", "-": "-", "sinh": "sinh(", "cosh": "cosh(", "tanh": "tanh(",
        "sin": "sin(", "cos": "cos(", "tan": "tan(", "log₂": "log₂(", "ln": "ln(", "log": "log("
    };

    const buttons = [
        "sin", "cos", "tan", "π", "e",
        "sin⁻¹", "cos⁻¹", "tan⁻¹", "(", ")",
        "x²", "x³", "√", "x^y", "n!",
        "ln", "log", "1/x", "MC", "MR",
        "7", "8", "9", "/", "M+",
        "4", "5", "6", "*", "M-",
        "1", "2", "3", "-", "MS",
        "0", ".", "±", "+", "="
    ];

    return (
        <div ref={calcRef} className="fixed top-12 right-8 bg-gray-800 p-4 rounded-lg shadow-2xl w-full max-w-sm mx-auto z-50" style={{ touchAction: 'none' }}>
            <div id="draggable-header" className="bg-gray-900 h-10 flex items-center justify-between p-2 rounded-t-md cursor-move mb-2">
                <div className="flex items-center gap-2 text-white">
                    <Move size={16} /> Scientific Calculator
                </div>
                <button onClick={onClose} className="text-white hover:text-red-500"><XCircle size={20} /></button>
            </div>
            <div className="bg-gray-900 text-white text-right p-4 rounded-md mb-4">
                <div className="text-gray-400 text-lg h-6 truncate">{input || '0'}</div>
                <div className="text-3xl font-bold h-10 break-all">{result}</div>
            </div>
            <div className="grid grid-cols-5 gap-2">
                <div className="col-span-5 flex items-center justify-center bg-gray-700 p-1 rounded text-white mb-1">
                    <input type="radio" id="deg" name="angle" checked={!isRadians} onChange={() => setIsRadians(false)} /><label htmlFor="deg" className="ml-1 mr-4">Deg</label>
                    <input type="radio" id="rad" name="angle" checked={isRadians} onChange={() => setIsRadians(true)} /><label htmlFor="rad" className="ml-1">Rad</label>
                </div>
                {buttons.map(b => {
                    const isOperator = ["/", "*", "-", "+", "="].includes(b);
                    const isNumber = !isNaN(parseInt(b)) || b === '.';
                    return (
                        <button key={b} onClick={() => handleButtonClick(btnMap[b] || b)} className={`p-3 rounded-lg text-lg font-bold transition-colors ${
                            isOperator ? 'bg-yellow-500 text-white hover:bg-yellow-600' :
                            isNumber ? 'bg-gray-200 text-black hover:bg-gray-300' :
                            'bg-gray-600 text-white hover:bg-gray-500'
                        } ${b === '=' ? 'col-span-2' : ''}`}>
                            {b}
                        </button>
                    );
                })}
                 <button onClick={() => handleButtonClick('C')} className="bg-red-500 text-white p-3 rounded-lg text-lg font-bold transition-colors">C</button>
                 <button onClick={() => handleButtonClick('←')} className="bg-red-500 text-white p-3 rounded-lg text-lg font-bold transition-colors">←</button>
            </div>
        </div>
    );
};

// Question Component: Renders a single question
const Question = ({ question, userAnswer, onAnswer, onOpenCalculator }) => {
  if (!question) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg w-full animate-fadeIn relative">
      <button onClick={onOpenCalculator} className="absolute top-4 right-4 text-gray-400 hover:text-blue-600 transition-colors p-2 z-10">
        <CalculatorIcon size={24} />
      </button>
      <p className="text-xl font-semibold text-gray-800 my-4">{question.text}</p>
      {question.type === 'mcq' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => onAnswer(option)}
              className={`p-4 rounded-lg text-left transition-all duration-200 border-2 ${
                userAnswer === option
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 border-blue-700 text-white shadow-md scale-105'
                  : 'bg-gray-100 border-gray-200 hover:bg-blue-100 hover:border-blue-300'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
      {question.type === 'numerical' && (
        <div>
          <input
            type="text"
            value={userAnswer || ''}
            onChange={(e) => onAnswer(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your numerical answer"
          />
        </div>
      )}
    </div>
  );
};

// Quiz Home Screen: User selects the quiz mode
const QuizHome = ({ onStartQuiz }) => {
  const quizOptions = [
    { name: 'Quick Sprint', questions: 10, time: 1800 }, // 30 mins
    { name: 'Marathon Prep', questions: 40, time: 7200 }, // 2 hours
    { name: 'Endurance Test', questions: 65, time: 10800 }, // 3 hours
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Welcome to the Quiz Challenge!</h1>
        <p className="text-gray-600 mb-12">Choose your challenge below to begin.</p>
        <div className="space-y-6">
          {quizOptions.map((option) => (
            <div key={option.name} className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl hover:border-blue-400">
              <h2 className="text-3xl font-bold text-blue-700 mb-4">{option.name}</h2>
              <div className="flex justify-center items-center space-x-8 text-gray-700 mb-6">
                <div className="flex items-center gap-2">
                    <HelpCircle className="h-6 w-6 text-blue-500" />
                    <span className="text-lg">{option.questions} Questions</span>
                </div>
                <div className="flex items-center gap-2">
                    <Clock className="h-6 w-6 text-blue-500" />
                    <span className="text-lg">{option.time >= 3600 ? `${option.time / 3600} Hour(s)` : `${option.time / 60} Mins`}</span>
                </div>
              </div>
              <button
                onClick={() => onStartQuiz(option.questions, option.time)}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold py-4 px-4 rounded-lg text-lg hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-transform transform hover:scale-105"
              >
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Quiz Screen: The main quiz interface
const QuizScreen = ({ questions, timeLimit, onQuizEnd }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState(Array(questions.length).fill(null));
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [timeSpent, setTimeSpent] = useState(Array(questions.length).fill(0));
  const [markedForReview, setMarkedForReview] = useState(Array(questions.length).fill(false));
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  
  const questionStartTime = useRef(Date.now());

  const submitFn = useRef();
  useEffect(() => {
    submitFn.current = () => onQuizEnd(userAnswers, timeSpent, markedForReview);
  });

  useEffect(() => {
    if (timeLeft <= 0) {
      submitFn.current();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
      const interval = setInterval(() => {
          setTimeSpent(prev => {
              const newTimeSpent = [...prev];
              newTimeSpent[currentQuestionIndex] += 1;
              return newTimeSpent;
          });
      }, 1000);
      return () => clearInterval(interval);
  }, [currentQuestionIndex]);

  const updateTimeAndNavigate = (nextIndex) => {
    questionStartTime.current = Date.now();
    setCurrentQuestionIndex(nextIndex);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) updateTimeAndNavigate(currentQuestionIndex + 1);
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) updateTimeAndNavigate(currentQuestionIndex - 1);
  };
  
  const handleAnswer = (answer) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };

  const handleMarkForReview = () => {
      const newMarked = [...markedForReview];
      newMarked[currentQuestionIndex] = !newMarked[currentQuestionIndex];
      setMarkedForReview(newMarked);
  };

  const handleClearResponse = () => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = null;
    setUserAnswers(newAnswers);
  };

  const handleQuizSubmit = () => setShowConfirmModal(true);
  
  const executeSubmit = () => {
    setShowConfirmModal(false);
    submitFn.current();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-4 md:p-8">
      {isCalculatorOpen && <ScientificCalculator onClose={() => setIsCalculatorOpen(false)} />}
      <header className="w-full max-w-7xl mx-auto bg-white p-4 rounded-xl shadow-md mb-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <h1 className="text-xl md:text-2xl font-bold text-gray-800">Quiz in Progress</h1>
            <div className="flex items-center bg-red-100 text-red-700 font-bold px-4 py-2 rounded-lg">
                <Clock className="mr-2" size={24} />
                <span>{formatTime(timeLeft)}</span>
            </div>
        </div>
        <div className="border-t border-gray-200 pt-4 flex flex-wrap justify-between items-center gap-4">
            <button onClick={handlePrev} disabled={currentQuestionIndex === 0} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-6 rounded-lg disabled:bg-gray-100 disabled:cursor-not-allowed transition">Previous</button>
            <div className="flex flex-wrap justify-center gap-2">
                <button onClick={handleMarkForReview} className={`font-bold py-2 px-6 rounded-lg transition flex items-center gap-2 text-white ${markedForReview[currentQuestionIndex] ? 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700' : 'bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600'}`}>
                    <Flag size={16} />
                    {markedForReview[currentQuestionIndex] ? 'Unmark' : 'Mark'}
                </button>
                <button onClick={handleClearResponse} className="font-bold py-2 px-6 rounded-lg transition flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800">
                    <XCircle size={16} />
                    Clear
                </button>
                <button onClick={handleQuizSubmit} className="text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 font-bold py-2 px-8 rounded-lg transition transform hover:scale-105">Submit</button>
            </div>
            <button onClick={handleNext} disabled={currentQuestionIndex === questions.length - 1} className="text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 font-bold py-2 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition">Next</button>
        </div>
      </header>
      <main className="flex-grow w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 lg:col-span-9">
          <Question
            question={questions[currentQuestionIndex]}
            userAnswer={userAnswers[currentQuestionIndex]}
            onAnswer={handleAnswer}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
          />
        </div>
        <aside className="md:col-span-4 lg:col-span-3">
          <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-gray-200">
            <h3 className="font-bold text-lg mb-3 text-center">Question Navigation</h3>
            <div className="grid grid-cols-5 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {questions.map((_, index) => {
                let statusClass = 'bg-gray-200 hover:bg-gray-300';
                if (markedForReview[index]) {
                    statusClass = 'bg-purple-500 text-white';
                } else if (userAnswers[index] !== null) {
                    statusClass = 'bg-green-500 text-white';
                }
                if (index === currentQuestionIndex) {
                    statusClass = 'bg-blue-600 text-white ring-2 ring-offset-2 ring-blue-600';
                }
                return (
                    <button
                      key={index}
                      onClick={() => updateTimeAndNavigate(index)}
                      className={`h-12 w-12 rounded-lg flex items-center justify-center font-semibold transition-all duration-200 ${statusClass}`}
                    >
                      {index + 1}
                    </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white p-8 rounded-lg shadow-xl text-center w-full max-w-md mx-4">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Confirm Submission</h2>
                <p className="mb-6 text-gray-600">Are you sure you want to end the quiz?</p>
                <div className="flex justify-center gap-4">
                    <button onClick={() => setShowConfirmModal(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-8 rounded-lg transition">Cancel</button>
                    <button onClick={executeSubmit} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-8 rounded-lg transition">Submit</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

// Review Card Component
const ReviewCard = ({ question, userAnswer, timeSpent, marked }) => {
    const isCorrect = String(userAnswer).toLowerCase() === String(question.answer).toLowerCase();

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg w-full animate-fadeIn">
            <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-medium text-blue-600 bg-blue-100 py-1 px-3 rounded-full">{question.topic}</span>
                <div className="flex items-center gap-4">
                    {marked && <span className="flex items-center text-sm text-purple-600 font-semibold"><Flag size={16} className="mr-1"/> Marked for Review</span>}
                    <div className="flex items-center text-sm text-gray-600">
                        <Clock size={16} className="mr-1" />
                        Time Taken: {formatTime(timeSpent)}
                    </div>
                </div>
            </div>
            <p className="text-xl font-semibold text-gray-800 my-4">{question.text}</p>
            
            {question.type === 'mcq' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {question.options.map(option => {
                        let style = "border-gray-300";
                        if (option === question.answer) {
                            style = "bg-green-100 border-green-500 text-green-800 font-semibold";
                        } else if (option === userAnswer) {
                            style = "bg-red-100 border-red-500 text-red-800 font-semibold";
                        }
                        return <div key={option} className={`p-4 rounded-lg border-2 ${style}`}>{option}</div>;
                    })}
                </div>
            )}
            {question.type === 'numerical' && (
                 <div className="space-y-3">
                    <div className={`p-4 rounded-lg border-2 ${isCorrect ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500'}`}>
                        <span className="font-semibold text-gray-700">Your Answer: </span>
                        <span className="font-bold">{userAnswer || 'Not Answered'}</span>
                    </div>
                    {!isCorrect && (
                        <div className="p-4 rounded-lg border-2 bg-green-100 border-green-500">
                            <span className="font-semibold text-gray-700">Correct Answer: </span>
                            <span className="font-bold">{question.answer}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


// Review Screen
const ReviewScreen = ({ questions, userAnswers, timeSpent, markedForReview, initialIndex, onBackToSummary }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col p-4 md:p-8">
            <header className="w-full max-w-5xl mx-auto bg-white p-4 rounded-xl shadow-md mb-6 flex items-center justify-between">
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Review Your Answers</h1>
                <button onClick={onBackToSummary} className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 transition">
                    <ArrowLeft size={20} />
                    Back to Overall Summary
                </button>
            </header>
            <main className="flex-grow w-full max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
                <div className="flex-grow">
                    <ReviewCard
                        question={questions[currentIndex]}
                        userAnswer={userAnswers[currentIndex]}
                        timeSpent={timeSpent[currentIndex]}
                        marked={markedForReview[currentIndex]}
                    />
                </div>
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="bg-white p-4 rounded-lg shadow-lg">
                        <h3 className="font-bold text-lg mb-3">Question {currentIndex + 1} / {questions.length}</h3>
                        <div className="grid grid-cols-5 gap-2 max-h-96 overflow-y-auto">
                            {questions.map((q, index) => {
                                const isCorrect = String(userAnswers[index]).toLowerCase() === String(q.answer).toLowerCase();
                                const attempted = userAnswers[index] !== null;
                                let statusClass = 'bg-gray-200 hover:bg-gray-300'; // Unattempted
                                if (attempted) {
                                    statusClass = isCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white';
                                }
                                if (markedForReview[index]) {
                                    statusClass += ' relative';
                                }
                                if (index === currentIndex) {
                                    statusClass += ' ring-2 ring-offset-2 ring-blue-600';
                                }
                                return (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentIndex(index)}
                                        className={`h-10 w-10 rounded-md flex items-center justify-center font-semibold transition-all duration-200 ${statusClass}`}
                                    >
                                        {markedForReview[index] && <Flag size={10} className="absolute top-1 right-1 text-white fill-purple-700 stroke-purple-700" />}
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </aside>
            </main>
            <footer className="w-full max-w-5xl mx-auto mt-6">
                <div className="bg-white p-4 rounded-xl shadow-md flex justify-between items-center">
                    <button onClick={handlePrev} disabled={currentIndex === 0} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-6 rounded-lg disabled:bg-gray-100 disabled:cursor-not-allowed transition">Previous</button>
                    <button onClick={handleNext} disabled={currentIndex === questions.length - 1} className="text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 font-bold py-2 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition">Next</button>
                </div>
            </footer>
        </div>
    );
};

// AI Study Plan Modal
const StudyPlanModal = ({ chartData, onClose }) => {
    const [studyPlan, setStudyPlan] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const generateStudyPlan = async () => {
            const weakestTopics = chartData.filter(d => d.Accuracy < 75).map(d => d.topic);
            if (weakestTopics.length === 0) {
                setStudyPlan("Congratulations! You've shown strong performance across all topics. Keep up the great work and consider trying a harder quiz to challenge yourself further.");
                setIsLoading(false);
                return;
            }

            const prompt = `Based on a quiz, a student's weakest topics are: ${weakestTopics.join(', ')}. Create a concise, actionable study plan for them. Provide 2-3 bullet points for each topic with specific suggestions for improvement. Use a friendly and encouraging tone.`;
            
            try {
                let chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
                const payload = { contents: chatHistory };
                const apiKey = "";
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
                const result = await response.json();
                if (result.candidates && result.candidates[0].content.parts.length > 0) {
                    const text = result.candidates[0].content.parts[0].text;
                    setStudyPlan(text);
                } else {
                    throw new Error("Invalid response structure from API.");
                }
            } catch (err) {
                setError('Sorry, I was unable to generate a study plan. Please try again.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        generateStudyPlan();
    }, [chartData]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fadeIn p-4" onClick={onClose}>
            <div className="bg-white p-6 md:p-8 rounded-lg shadow-xl w-full max-w-3xl relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><XCircle size={28} /></button>
                <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-3"><BrainCircuit size={32} className="text-blue-600"/>Your Personalized Study Plan</h2>
                {isLoading && <div className="text-center p-8">Generating your plan...</div>}
                {error && <div className="p-4 bg-red-100 border border-red-200 rounded-lg text-red-700">{error}</div>}
                {studyPlan && <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">{studyPlan}</div>}
            </div>
        </div>
    );
};


// Results Screen: Shows the final score and analysis
const ResultsScreen = ({ questions, userAnswers, timeSpent, markedForReview, onRestart, onStartReview }) => {
  const [showStudyPlan, setShowStudyPlan] = useState(false);

  let score = 0, correctAnswers = 0, wrongAnswers = 0, attempted = 0;
  questions.forEach((question, index) => {
    const userAnswer = userAnswers[index];
    if (userAnswer !== null && userAnswer !== '') {
      attempted++;
      if (String(userAnswer).toLowerCase() === String(question.answer).toLowerCase()) {
        score += 4;
        correctAnswers++;
      } else {
        score -= 1;
        wrongAnswers++;
      }
    }
  });
  const unattempted = questions.length - attempted;

  const topicPerformance = questions.reduce((acc, question, index) => {
      const topic = question.topic;
      if (!acc[topic]) acc[topic] = { correct: 0, total: 0 };
      acc[topic].total++;
      const userAnswer = userAnswers[index];
      if (userAnswer !== null && userAnswer !== '' && String(userAnswer).toLowerCase() === String(question.answer).toLowerCase()) {
          acc[topic].correct++;
      }
      return acc;
  }, {});

  const chartData = Object.keys(topicPerformance).map(topic => ({
      topic,
      Accuracy: parseFloat(((topicPerformance[topic].correct / topicPerformance[topic].total) * 100).toFixed(2)),
      correct: topicPerformance[topic].correct,
      total: topicPerformance[topic].total,
  }));
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white p-8 rounded-2xl shadow-xl animate-fadeIn">
        <div className="text-center mb-8">
            <Award className="mx-auto text-yellow-500 h-16 w-16 mb-4" />
            <h1 className="text-4xl font-bold text-gray-800">Quiz Completed!</h1>
            <p className="text-2xl text-blue-600 font-semibold mt-2">Your Final Score: {score}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center"><PieChart className="mr-2"/>Topic Performance</h2>
                <div className="bg-gray-50 p-4 rounded-lg h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" domain={[0, 100]} unit="%" />
                            <YAxis dataKey="topic" type="category" width={80} />
                            <Tooltip formatter={(value) => `${value}%`} />
                            <Legend />
                            <Bar dataKey="Accuracy" fill="#8884d8">
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div>
                 <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center"><BarChart2 className="mr-2"/>Summary</h2>
                 <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-green-100 p-4 rounded-lg"><CheckCircle className="mx-auto text-green-600 h-8 w-8 mb-2" /><p className="text-2xl font-bold text-green-800">{correctAnswers}</p><p className="text-sm text-green-700">Correct</p></div>
                    <div className="bg-red-100 p-4 rounded-lg"><XCircle className="mx-auto text-red-600 h-8 w-8 mb-2" /><p className="text-2xl font-bold text-red-800">{wrongAnswers}</p><p className="text-sm text-red-700">Incorrect</p></div>
                    <div className="bg-yellow-100 p-4 rounded-lg"><Target className="mx-auto text-yellow-600 h-8 w-8 mb-2" /><p className="text-2xl font-bold text-yellow-800">{attempted}</p><p className="text-sm text-yellow-700">Attempted</p></div>
                    <div className="bg-gray-200 p-4 rounded-lg"><HelpCircle className="mx-auto text-gray-600 h-8 w-8 mb-2" /><p className="text-2xl font-bold text-gray-800">{unattempted}</p><p className="text-sm text-gray-700">Unattempted</p></div>
                </div>
                 <button onClick={() => setShowStudyPlan(true)} className="mt-4 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all">
                    <BrainCircuit size={20} /> ✨ Generate Study Plan
                </button>
            </div>
        </div>

        <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center"><BookOpen className="mr-2"/>Detailed Analysis</h2>
            <div className="max-h-72 overflow-y-auto pr-2 border rounded-lg">
                <table className="w-full text-left table-auto">
                    <thead className="bg-gray-100 sticky top-0"><tr className="border-b"><th className="p-3 font-semibold text-gray-600">Q.No</th><th className="p-3 font-semibold text-gray-600">Topic</th><th className="p-3 font-semibold text-gray-600">Status</th><th className="p-3 font-semibold text-gray-600">Time</th><th className="p-3 font-semibold text-gray-600">Review</th></tr></thead>
                    <tbody>
                        {questions.map((q, i) => {
                            const userAnswer = userAnswers[i];
                            const isCorrect = String(userAnswer).toLowerCase() === String(q.answer).toLowerCase();
                            let status;
                            if (userAnswer === null || userAnswer === '') status = <span className="font-semibold text-gray-500">Skipped</span>;
                            else if (isCorrect) status = <span className="font-semibold text-green-600">Correct</span>;
                            else status = <span className="font-semibold text-red-600">Incorrect</span>;
                            return (
                                <tr key={i} className="border-b border-gray-200 hover:bg-gray-50">
                                    <td className="p-3 font-medium">{i + 1}</td>
                                    <td className="p-3">{q.topic}</td>
                                    <td className="p-3 flex items-center gap-2">{status} {markedForReview[i] && <Flag size={14} className="text-purple-600"/>}</td>
                                    <td className="p-3">{formatTime(timeSpent[i])}</td>
                                    <td className="p-3"><button onClick={() => onStartReview(i)} className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded-full text-sm font-semibold flex items-center"><Eye size={14} className="mr-1"/>View</button></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
        
        <div className="text-center mt-8">
            <button onClick={onRestart} className="text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 font-bold py-3 px-8 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300 transition-transform transform hover:scale-105">Take Another Quiz</button>
        </div>
      </div>
      {showStudyPlan && (
        <StudyPlanModal chartData={chartData} onClose={() => setShowStudyPlan(false)} />
      )}
    </div>
  );
};


// Main App Component: Manages the overall state and flow
export default function App() {
  const [quizState, setQuizState] = useState('home'); // 'home', 'active', 'results', 'review'
  const [quizSettings, setQuizSettings] = useState({ questions: [], timeLimit: 0 });
  const [quizResults, setQuizResults] = useState({ userAnswers: [], timeSpent: [], markedForReview: [] });
  const [reviewIndex, setReviewIndex] = useState(0);

  const handleStartQuiz = (numQuestions, timeLimit) => {
    const shuffled = [...ALL_QUESTIONS].sort(() => 0.5 - Math.random());
    const questionCount = Math.min(numQuestions, shuffled.length);
    const selectedQuestions = shuffled.slice(0, questionCount);
    
    setQuizSettings({ questions: selectedQuestions, timeLimit: timeLimit });
    setQuizState('active');
  };

  const handleQuizEnd = (userAnswers, timeSpent, markedForReview) => {
    setQuizResults({ userAnswers, timeSpent, markedForReview });
    setQuizState('results');
  };

  const handleRestart = () => {
    setQuizState('home');
    setQuizResults({ userAnswers: [], timeSpent: [], markedForReview: [] });
  };

  const handleStartReview = (index) => {
      setReviewIndex(index);
      setQuizState('review');
  };

  const handleBackToSummary = () => {
      setQuizState('results');
  };

  const renderContent = () => {
    switch (quizState) {
      case 'active':
        return <QuizScreen questions={quizSettings.questions} timeLimit={quizSettings.timeLimit} onQuizEnd={handleQuizEnd} />;
      case 'results':
        return <ResultsScreen questions={quizSettings.questions} userAnswers={quizResults.userAnswers} timeSpent={quizResults.timeSpent} markedForReview={quizResults.markedForReview} onRestart={handleRestart} onStartReview={handleStartReview} />;
      case 'review':
        return <ReviewScreen questions={quizSettings.questions} userAnswers={quizResults.userAnswers} timeSpent={quizResults.timeSpent} markedForReview={quizResults.markedForReview} initialIndex={reviewIndex} onBackToSummary={handleBackToSummary} />;
      case 'home':
      default:
        return <QuizHome onStartQuiz={handleStartQuiz} />;
    }
  };

  return (
    <div className="font-sans">
      {renderContent()}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Inter', sans-serif; }
        .animate-fadeIn { animation: fadeIn 0.5s ease-in-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .prose {
            line-height: 1.6;
        }
        .prose h3 {
            font-size: 1.25rem;
            font-weight: 600;
            margin-top: 1.5em;
            margin-bottom: 0.5em;
        }
        .prose ul {
            list-style-type: disc;
            padding-left: 1.5em;
        }
        .prose li {
            margin-bottom: 0.5em;
        }
      `}</style>
    </div>
  );
}
