import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LifeHearts } from '@/components/LifeHearts';
import { Badge } from '@/components/ui/Badge';

const questions = [
  {
    id: 1,
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    correct: 1,
  },
  {
    id: 2,
    question: "Which data structure uses LIFO (Last In, First Out)?",
    options: ["Queue", "Stack", "Array", "Linked List"],
    correct: 1,
  },
  {
    id: 3,
    question: "What does ACID stand for in database transactions?",
    options: [
      "Atomicity, Consistency, Isolation, Durability",
      "Accuracy, Consistency, Integrity, Durability",
      "Atomicity, Concurrency, Isolation, Durability",
      "Availability, Consistency, Integrity, Durability"
    ],
    correct: 0,
  },
];

export const QuizPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  const [currentQuestion, setCurrentQuestion] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<number, number>>({});
  const [submitted, setSubmitted] = React.useState(false);
  
  const handleAnswer = (questionId: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };
  
  const handleSubmit = () => {
    setSubmitted(true);
  };
  
  const question = questions[currentQuestion];
  const isAnswered = answers[question.id] !== undefined;
  const isCorrect = answers[question.id] === question.correct;
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Quiz: {nodeId}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Subject: {subjectId}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Quiz</Badge>
            <LifeHearts />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;