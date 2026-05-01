import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { RefreshCw, CheckCircle2, AlertCircle, ExternalLink, BookOpen, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MoodleSyncDialogProps {
  isOpen: boolean;
  onClose: () => void;
  assignment?: {
    id: number;
    test_title?: string;
    group_name?: string;
    moodle_assignment_id?: number;
  };
}

export default function MoodleSyncDialog({ isOpen, onClose, assignment }: MoodleSyncDialogProps) {
  const queryClient = useQueryClient();
  const [filterMode, setFilterMode] = React.useState<'best' | 'first' | 'last'>('best');

  const { data: assignments = [], isLoading: isLoadingAssignments } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => teacherService.getAssignments(),
    enabled: isOpen && !assignment,
  });

  const [selectedAssignmentId, setSelectedAssignmentId] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (assignment) {
      setSelectedAssignmentId(assignment.id);
    }
  }, [assignment]);

  const syncMutation = useMutation({
    mutationFn: ({ id, mode }: { id: number; mode: 'best' | 'first' | 'last' }) =>
      teacherService.syncAssignmentToMoodle(id, mode),
    onSuccess: () => {
      toast.success('Natijalar Moodle ga muvaffaqiyatli sinxronizatsiya qilindi');
      queryClient.invalidateQueries({ queryKey: ['teacher-assignments'] });
      onClose();
    },
    onError: (error: any) => {
      toast.error('Xatolik', {
        description: error.response?.data?.detail || 'Sinxronizatsiyada xatolik yuz berdi',
      });
    },
  });

  const currentAssignment = assignment || assignments.find((a) => a.id === selectedAssignmentId);
  const moodleLinkedAssignments = assignments.filter((a) => a.moodle_assignment_id);

  const handleSync = () => {
    if (selectedAssignmentId) {
      syncMutation.mutate({ id: selectedAssignmentId, mode: filterMode });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-8 bg-indigo-600 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <RefreshCw className="w-24 h-24 rotate-12" />
          </div>
          <DialogTitle className="text-2xl font-black tracking-tight mb-2 flex items-center gap-3">
            <RefreshCw className={cn("w-6 h-6", syncMutation.isPending && "animate-spin")} />
            Moodle Sinxronizatsiya
          </DialogTitle>
          <DialogDescription className="text-indigo-100 font-medium">
            Talaba natijalarini Moodle tizimiga yuborish
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 space-y-6">
          {!assignment && (
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
                Topshiriqni tanlang
              </label>
              <Select
                value={selectedAssignmentId?.toString()}
                onValueChange={(val) => setSelectedAssignmentId(Number(val))}
              >
                <SelectTrigger className="h-14 rounded-2xl border-slate-200 bg-slate-50/50 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-700">
                  <SelectValue placeholder="Topshiriqni tanlang" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-slate-200 shadow-xl p-2">
                  {isLoadingAssignments ? (
                    <div className="p-4 text-center text-slate-400 italic">Yuklanmoqda...</div>
                  ) : moodleLinkedAssignments.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 italic">Moodle ga ulangan topshiriqlar topilmadi</div>
                  ) : (
                    moodleLinkedAssignments.map((a) => (
                      <SelectItem 
                        key={a.id} 
                        value={a.id.toString()}
                        className="rounded-xl py-3 focus:bg-indigo-50 focus:text-indigo-700"
                      >
                        <div className="flex flex-col">
                          <span className="font-bold">{a.test_title}</span>
                          <span className="text-[10px] text-slate-400">{a.group_name}</span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {currentAssignment && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 space-y-2">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <BookOpen className="w-4 h-4" />
                {currentAssignment.test_title}
              </div>
              <div className="flex items-center gap-2 text-indigo-500 font-medium text-xs">
                <Users className="w-4 h-4" />
                {currentAssignment.group_name}
              </div>
              {currentAssignment.moodle_assignment_id && (
                <div className="flex items-center gap-2 text-amber-600 font-bold text-[10px] uppercase tracking-wider mt-2">
                  <ExternalLink className="w-3 h-3" />
                  Moodle ID: {currentAssignment.moodle_assignment_id}
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
              Urinishni tanlash strategiyasi
            </label>
            <Select
              value={filterMode}
              onValueChange={(val: any) => setFilterMode(val)}
            >
              <SelectTrigger className="h-14 rounded-2xl border-slate-200 bg-slate-50/50 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-700">
                <SelectValue placeholder="Strategiyani tanlang" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200 shadow-xl p-2">
                <SelectItem value="best" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Eng yaxshi natija</span>
                    <span className="text-[10px] text-slate-400">Eng yuqori ball to'plangan urinish</span>
                  </div>
                </SelectItem>
                <SelectItem value="first" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Birinchi urinish</span>
                    <span className="text-[10px] text-slate-400">Xronologik birinchi urinish</span>
                  </div>
                </SelectItem>
                <SelectItem value="last" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Oxirgi urinish</span>
                    <span className="text-[10px] text-slate-400">Eng so'nggi topshirilgan urinish</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-100">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 font-medium leading-relaxed">
              Sinxronizatsiya natijasida Moodle dagi mavjud baholar yangilanishi mumkin. 
              Faqat yakunlangan urinishlar yuboriladi.
            </p>
          </div>
        </div>

        <DialogFooter className="p-8 bg-slate-50 flex flex-col sm:flex-row gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="flex-1 h-12 rounded-2xl font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleSync}
            disabled={syncMutation.isPending || !selectedAssignmentId}
            className="flex-1 h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-100 flex items-center gap-2"
          >
            {syncMutation.isPending ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Sinxronizatsiya...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" /> Sinxronizatsiya qilish
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
