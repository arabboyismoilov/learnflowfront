import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  ArrowLeft,
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  HelpCircle,
  LayoutDashboard,
  BookOpen,
  FileText,
  FileCode,
  ClipboardList,
  CheckCircle2,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import QuestionForm from './components/QuestionForm';
import type { Question } from '@/types';
import BulkQuestionImport from './components/BulkQuestionImport';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function QuestionManagement() {
  const { testId } = useParams<{ testId: string }>();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isBulkOpen, setIsBulkOpen] = React.useState(false);
  const [editingQuestion, setEditingQuestion] = React.useState<Question | null>(null);

  const numericTestId = Number(testId);

  // Fetch questions
  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['questions', numericTestId],
    queryFn: () => teacherService.getTestQuestions(numericTestId),
    enabled: !!numericTestId,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => teacherService.addQuestion(numericTestId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions', numericTestId] });
      setIsCreateOpen(false);
      toast.success('Savol muvaffaqiyatli qo\'shildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Qo\'shishda xatolik yuz berdi' });
    }
  });

  // Bulk create mutation
  const bulkCreateMutation = useMutation({
    mutationFn: (data: { questions: any[] }) => teacherService.bulkAddQuestions(numericTestId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['questions', numericTestId] });
      setIsBulkOpen(false);
      toast.success(`${data.count || 'Barcha'} savollar muvaffaqiyatli import qilindi`);
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Import qilishda xatolik yuz berdi' });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => teacherService.updateQuestion(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions', numericTestId] });
      setEditingQuestion(null);
      toast.success('Savol yangilandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yangilashda xatolik yuz berdi' });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => teacherService.deleteQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions', numericTestId] });
      toast.success('Savol o\'chirildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'O\'chirishda xatolik yuz berdi' });
    }
  });

  return (
    <DashboardLayout navItems={teacherNavItems} title="Savollar boshqaruvi">
      <div className="flex flex-col gap-6">
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Link to="/teacher/tests">
            <Button variant="ghost" className="rounded-xl flex items-center gap-2 text-slate-500 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4" /> Testlar ro'yxatiga qaytish
            </Button>
          </Link>

          <div className="flex items-center gap-3">
            <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
              <DialogTrigger
                render={
                  <Button variant="outline" className="rounded-xl border-slate-200 flex items-center gap-2 px-5 font-bold">
                    <FileCode className="w-4 h-4 text-indigo-500" /> JSON Import
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>JSON orqali savollarni import qilish</DialogTitle>
                  <DialogDescription>
                    Savollar va ularning variantlarini JSON formatida joylang.
                  </DialogDescription>
                </DialogHeader>
                <BulkQuestionImport
                  onSubmit={(data) => bulkCreateMutation.mutate(data)}
                  isLoading={bulkCreateMutation.isPending}
                />
              </DialogContent>
            </Dialog>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger
                render={
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 px-5 font-bold shadow-lg shadow-indigo-100">
                    <Plus className="w-4 h-4" /> Savol qo'shish
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Yangi savol yaratish</DialogTitle>
                  <DialogDescription>
                    Test uchun yangi savol va javob variantlarini kiriting.
                  </DialogDescription>
                </DialogHeader>
                <QuestionForm
                  onSubmit={(data) => createMutation.mutate(data)}
                  isLoading={createMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12 text-slate-400">Yuklanmoqda...</div>
          ) : questions.length === 0 ? (
            <Card className="border-dashed border-slate-200 bg-white">
              <CardContent className="py-20 text-center">
                <HelpCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-medium italic">Ushbu testda hali savollar yo'q</p>
                <Button
                  variant="outline"
                  className="mt-4 rounded-xl border-slate-200"
                  onClick={() => setIsCreateOpen(true)}
                >
                  Birinchi savolni qo'shish
                </Button>
              </CardContent>
            </Card>
          ) : (
            questions.map((question, index) => (
              <Card key={question.id} className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden hover:border-indigo-200 transition-all">
                <CardContent className="p-0">
                  <div className="p-6 border-b border-slate-50 flex items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-sm shrink-0">
                        {index + 1}
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-900 font-bold leading-relaxed">{question.question_text}</p>
                        <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider">{question.score} ball</p>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-full shrink-0">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-40 rounded-xl p-1.5 shadow-xl border-slate-200">
                        <DropdownMenuItem
                          onClick={() => setEditingQuestion(question)}
                          className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                        >
                          <Edit2 className="w-4 h-4 text-slate-400" /> Tahrirlash
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            if (confirm('Ushbu savolni o\'chirmoqchimisiz?')) {
                              deleteMutation.mutate(question.id);
                            }
                          }}
                          className="flex items-center gap-2 text-red-600 focus:text-red-600 focus:bg-red-50 rounded-lg cursor-pointer py-2.5"
                        >
                          <Trash2 className="w-4 h-4" /> O'chirish
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-100">
                    {question.options.map((opt, optIndex) => {
                      const optLabel = String.fromCharCode(65 + optIndex); // A, B, C, D...
                      return (
                        <div
                          key={optIndex}
                          className={`p-4 flex items-center gap-3 bg-white ${opt.is_correct ? 'bg-indigo-50/30' : ''}`}
                        >
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold border transition-colors
                            ${opt.is_correct
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white border-slate-200 text-slate-400'}`}
                          >
                            {optLabel}
                          </div>
                          <span className={`text-sm ${opt.is_correct ? 'text-indigo-900 font-semibold' : 'text-slate-600 font-medium'}`}>
                            {opt.option_text}
                          </span>
                          {opt.is_correct && (
                            <CheckCircle2 className="w-4 h-4 text-indigo-600 ml-auto" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingQuestion} onOpenChange={(open) => !open && setEditingQuestion(null)}>
        <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Savolni tahrirlash</DialogTitle>
            <DialogDescription>
              Savol matni va variantlarini o'zgartiring.
            </DialogDescription>
          </DialogHeader>
          {editingQuestion && (
            <QuestionForm
              initialData={editingQuestion}
              onSubmit={(data) => updateMutation.mutate({ id: editingQuestion.id, data })}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
