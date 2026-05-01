import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentApi, type StudentAssignmentFull, type AttemptResponse } from '@/api/student';
import { Loader2, ChevronLeft, ChevronRight, Send, Clock, CheckCircle2, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function AssignmentTake() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [assignment, setAssignment] = useState<StudentAssignmentFull | null>(null);
  const [attempt, setAttempt] = useState<AttemptResponse | null>(null);
  const [result, setResult] = useState<AttemptResponse | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (assignmentId && !initialized.current) {
      initialized.current = true;
      loadData();
    }
  }, [assignmentId]);

  const loadData = async () => {
    try {
      const [assignmentData, attemptData] = await Promise.all([
        studentApi.getAssignmentDetail(Number(assignmentId)),
        studentApi.startAssignment(Number(assignmentId))
      ]);
      setAssignment(assignmentData);
      setAttempt(attemptData);

      // Initialize answers from existing attempt if any
      if (attemptData.answers && attemptData.answers.length > 0) {
        const existingAnswers: Record<number, number> = {};
        attemptData.answers.forEach(ans => {
          existingAnswers[ans.question_id] = ans.selected_option_id;
        });
        setAnswers(existingAnswers);
      }

      // Initialize timer if needed
      if (attemptData.status === 'IN_PROGRESS') {
        // Append Z if not present to treat as UTC
        const startTimeStr = attemptData.started_at.endsWith('Z') ? attemptData.started_at : attemptData.started_at + 'Z';
        const startTime = new Date(startTimeStr).getTime();
        const durationMs = assignmentData.duration_minutes * 60 * 1000;
        const endTime = startTime + durationMs;
        const now = new Date().getTime();
        const initialTimeLeft = Math.max(0, Math.floor((endTime - now) / 1000));
        
        console.log('Timer info:', { startTime: new Date(startTime), endTime: new Date(endTime), now: new Date(now), initialTimeLeft });
        
        setTimeLeft(initialTimeLeft);
      } else {
        toast.info('Bu topshiriq allaqachon yakunlangan');
        navigate('/student/attempts');
      }
    } catch (error: any) {
      toast.error('Topshiriqni yuklashda xatolik yuz berdi');
      console.error(error);
      navigate('/student/assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!attempt || submitting) return;
    
    setSubmitting(true);
    try {
      const payload = {
        answers: Object.entries(answers).map(([qId, oId]) => ({
          question_id: Number(qId),
          selected_option_id: oId
        }))
      };
      const resultData = await studentApi.submitAttempt(attempt.id, payload);
      setResult(resultData);
      toast.success('Test muvaffaqiyatli topshirildi!');
    } catch (error) {
      toast.error('Testni yakunlashda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  }, [attempt, answers, submitting]);

  useEffect(() => {
    if (timeLeft === null) return;

    if (timeLeft <= 0) {
      if (timeLeft === 0 && !submitting) {
        setTimeLeft(null);
        handleSubmit();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => (prev !== null && prev > 0 ? prev - 1 : prev));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, handleSubmit, submitting]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading || !assignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-500 font-medium text-lg">Test yuklanmoqda...</p>
      </div>
    );
  }

  const currentQuestion = assignment.test.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / assignment.test.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Header - Fixed/Compact */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-slate-900 truncate">{assignment.test_title}</h1>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                  {assignment.group_name}
                </span>
                <span>• {assignment.test.questions.length} ta savol</span>
              </div>
            </div>

            <div className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-lg font-bold transition-colors",
              timeLeft && timeLeft < 300 ? "bg-red-50 text-red-600 animate-pulse" : "bg-indigo-50 text-indigo-700"
            )}>
              <Clock className="w-4 h-4" />
              {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
            </div>
          </div>
        </div>

        {/* Question Navigation Bar - Horizontal */}
        <div className="border-t border-slate-100 bg-slate-50/50">
          <div className="max-w-5xl mx-auto px-4">
            <div className="flex items-center gap-2 py-3 overflow-x-auto no-scrollbar">
              {assignment.test.questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isCurrent = currentQuestionIndex === idx;
                
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQuestionIndex(idx)}
                    className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-lg font-bold text-xs transition-all flex items-center justify-center border-2",
                      isCurrent 
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-100" 
                        : isAnswered
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Question Area */}
      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-6 gap-6 overflow-auto">
        <div className="flex-1 flex flex-col bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Question Text */}
          <div className="p-6 border-b border-slate-100 bg-slate-50/30">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-1 rounded">
                Savol {currentQuestionIndex + 1}
              </span>
            </div>
            <h2 className="text-base md:text-lg font-bold text-slate-900 leading-relaxed">
              {currentQuestion.question_text}
            </h2>
          </div>

          {/* Options */}
          <div className="p-6 flex-1 overflow-auto">
            <div className="grid gap-3 max-w-3xl mx-auto">
              {currentQuestion.options.map((option) => {
                const isSelected = answers[currentQuestion.id] === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => setAnswers({ ...answers, [currentQuestion.id]: option.id })}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border-2 text-left transition-all group",
                      isSelected
                        ? "bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm"
                        : "bg-white border-slate-100 hover:border-indigo-200 hover:bg-slate-50 text-slate-600"
                    )}
                  >
                    <span className="font-medium text-sm md:text-base">{option.option_text}</span>
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0",
                      isSelected ? "border-indigo-600 bg-indigo-600" : "border-slate-200 group-hover:border-indigo-300"
                    )}>
                      {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Footer - Navigation Buttons */}
      <footer className="bg-white border-t border-slate-200 p-6 sticky bottom-0">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="text-slate-700 border-slate-200 hover:bg-slate-50 font-bold h-12 px-6 rounded-xl transition-all active:scale-95"
          >
            <ChevronLeft className="w-5 h-5 mr-2" /> Oldingisi
          </Button>

          {currentQuestionIndex === assignment.test.questions.length - 1 ? (
            <Button
              size="lg"
              onClick={() => {
                const unanswered = assignment.test.questions.length - Object.keys(answers).length;
                if (unanswered > 0) {
                  if (!confirm(`${unanswered} ta savolga javob berilmagan. Rostdan ham yakunlamoqchimisiz?`)) return;
                } else {
                  if (!confirm('Testni yakunlab natijani yubormoqchimisiz?')) return;
                }
                handleSubmit();
              }}
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 px-8 rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
              Testni yakunlash
            </Button>
          ) : (
            <Button
              variant="outline"
              size="lg"
              onClick={() => setCurrentQuestionIndex(prev => Math.min(assignment.test.questions.length - 1, prev + 1))}
              className="text-slate-700 border-slate-200 hover:bg-slate-50 font-bold h-12 px-6 rounded-xl transition-all active:scale-95"
            >
              Keyingisi <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </footer>

      {/* Result Modal */}
      <Dialog open={!!result} onOpenChange={() => result && navigate('/student/attempts')}>
        <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-indigo-600 p-8 flex flex-col items-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <DialogTitle className="text-2xl font-bold text-white mb-1">Test yakunlandi!</DialogTitle>
            <DialogDescription className="text-indigo-100 font-medium">
              Sizning natijangiz muvaffaqiyatli saqlandi.
            </DialogDescription>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Ball</span>
                <span className="text-3xl font-black text-indigo-600">{result?.total_score}</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">To'g'ri javoblar</span>
                <span className="text-3xl font-black text-emerald-600">
                  {result?.answers.filter(a => a.is_correct).length} / {assignment?.test.questions.length}
                </span>
              </div>
            </div>

            <Button
              onClick={() => navigate('/student/attempts')}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 rounded-xl shadow-lg shadow-indigo-100"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Tushunarli
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
