import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import {
  PlusCircle,
  Loader2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  ExternalLink,
  RefreshCw,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface GroupAssignTestDialogProps {
  group: any;
  isOpen: boolean;
  onClose: () => void;
  showGroupSelect?: boolean;
}

export default function GroupAssignTestDialog({ group, isOpen, onClose, showGroupSelect }: GroupAssignTestDialogProps) {
  const queryClient = useQueryClient();

  const { data: tests = [], isLoading: isLoadingTests } = useQuery({
    queryKey: ['teacher-tests'],
    queryFn: () => teacherService.getTests(),
    enabled: isOpen,
  });

  const { data: groups = [], isLoading: isLoadingGroups } = useQuery({
    queryKey: ['teacher-groups'],
    queryFn: () => teacherService.getGroups(),
    enabled: !!showGroupSelect && isOpen,
  });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(z.object({
      test_id: z.string().min(1, 'Testni tanlang'),
      group_id: showGroupSelect ? z.string().min(1, 'Guruhni tanlang') : z.string().optional(),
      name: z.string().optional(),
      moodle_assignment_id: z.string().optional(),
      start_time: z.string().min(1, 'Boshlanish vaqtini kiriting'),
      end_time: z.string().min(1, 'Tugash vaqtini kiriting'),
      max_attempts: z.string().min(1, 'Urinishlar sonini kiriting'),
      passing_score: z.string().min(1, 'O\'tish balini kiriting'),
    })),
    defaultValues: {
      test_id: '',
      group_id: '',
      name: '',
      moodle_assignment_id: '',
      start_time: '',
      end_time: '',
      max_attempts: '1',
      passing_score: '60',
    },
  });

  const selectedTestId = useWatch({ control, name: 'test_id' });
  const selectedTest = tests.find(t => t.id.toString() === selectedTestId);

  const { data: moodleAssignments = [], isLoading: isLoadingMoodle } = useQuery({
    queryKey: ['moodle-assignments', selectedTest?.subject_id],
    queryFn: () => teacherService.getMoodleAssignments(selectedTest!.subject_id),
    enabled: !!selectedTest?.subject_id,
  });

  const assignMutation = useMutation({
    mutationFn: (data: any) => teacherService.createAssignment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-assignments'] });
      if (group?.id) {
        queryClient.invalidateQueries({ queryKey: ['group-assignments', group.id] });
      }
      toast.success('Test muvaffaqiyatli tayinlandi');
      onClose();
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Topshiriq yaratishda xatolik yuz berdi' });
    }
  });

  const handleFormSubmit = (values: any) => {
    assignMutation.mutate({
      test_id: Number(values.test_id),
      group_id: showGroupSelect ? Number(values.group_id) : group.id,
      name: values.name || undefined,
      moodle_assignment_id: values.moodle_assignment_id ? Number(values.moodle_assignment_id) : undefined,
      start_time: new Date(values.start_time).toISOString(),
      end_time: new Date(values.end_time).toISOString(),
      max_attempts: Number(values.max_attempts),
      passing_score: Number(values.passing_score),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl rounded-3xl border-none shadow-2xl p-0 overflow-hidden">
        <DialogHeader className="p-8 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <PlusCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black tracking-tight">
                {showGroupSelect ? 'Yangi topshiriq yaratish' : group.name}
              </DialogTitle>
              <DialogDescription className="text-indigo-100 font-medium opacity-90">
                {showGroupSelect ? 'Test va guruhni tanlang' : 'Guruhga topshiriq yaratish va vaqtlarini belgilash'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-8 space-y-6 bg-white max-h-[70vh] overflow-y-auto">
          <div className="grid gap-6">
            <div className="grid gap-2">
              <Label className="text-slate-700 font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" /> Topshiriq nomi (ixtiyoriy)
              </Label>
              <Input
                {...register('name')}
                placeholder="Masalan: 1-oraliq nazorat"
                className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base"
              />
            </div>
            {showGroupSelect && (
              <div className="grid gap-2">
                <Label className="text-slate-700 font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" /> Guruhni tanlang
                </Label>
                <Select onValueChange={(val) => setValue('group_id', val)}>
                  <SelectTrigger className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base">
                    <SelectValue placeholder="Guruhni tanlang" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-slate-100 shadow-xl p-2">
                    {isLoadingGroups ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                      </div>
                    ) : (
                      groups.map((g: any) => (
                        <SelectItem key={g.id} value={g.id.toString()} className="rounded-xl py-3">
                          {g.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {errors.group_id && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.group_id.message as string}
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-2">
              <Label className="text-slate-700 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-500" /> Testni tanlang
              </Label>
              <Select onValueChange={(val) => {
                setValue('test_id', val);
                setValue('moodle_assignment_id', '');
              }}>
                <SelectTrigger className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base">
                  <SelectValue placeholder="Topshiriq uchun testni tanlang" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-slate-100 shadow-xl p-2">
                  {isLoadingTests ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                    </div>
                  ) : tests.length === 0 ? (
                    <div className="p-4 text-center text-sm text-slate-400 italic">Testlar topilmadi</div>
                  ) : (
                    tests.map((test: any) => (
                      <SelectItem key={test.id} value={test.id.toString()} className="rounded-xl py-3 focus:bg-indigo-50 focus:text-indigo-600">
                        <div className="flex flex-col">
                          <span className="font-bold">{test.title}</span>
                          <span className="text-xs text-slate-400">{test.question_count || 0} ta savol • {test.duration_minutes} daqiqa</span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.test_id && (
                <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.test_id.message as string}
                </p>
              )}
            </div>

            {selectedTest && (
              <div className="grid gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <Label className="text-slate-700 font-bold flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-indigo-500" /> Moodle topshiriq (ixtiyoriy)
                </Label>
                <Select onValueChange={(val) => setValue('moodle_assignment_id', val)}>
                  <SelectTrigger className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base">
                    {isLoadingMoodle ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                        <span>Yuklanmoqda...</span>
                      </div>
                    ) : (
                      <SelectValue placeholder="Moodle topshirig'ini tanlang" />
                    )}
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-slate-100 shadow-xl p-2">
                    {moodleAssignments.length === 0 ? (
                      <div className="p-4 text-center text-sm text-slate-400 italic">Moodle topshiriqlari topilmadi</div>
                    ) : (
                      moodleAssignments.map((ma: any) => (
                        <SelectItem key={ma.moodle_assignment_id} value={ma.moodle_assignment_id.toString()} className="rounded-xl py-3">
                          {ma.moodle_assignment_name} (ID: {ma.moodle_assignment_id})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="grid gap-2">
                <Label className="text-slate-700 font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-500" /> Boshlanish vaqti
                </Label>
                <Input
                  type="datetime-local"
                  {...register('start_time')}
                  className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base"
                />
                {errors.start_time && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.start_time.message as string}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label className="text-slate-700 font-bold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-500" /> Tugash vaqti
                </Label>
                <Input
                  type="datetime-local"
                  {...register('end_time')}
                  className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base"
                />
                {errors.end_time && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.end_time.message as string}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="grid gap-2">
                <Label className="text-slate-700 font-bold flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-indigo-500" /> Urinishlar soni
                </Label>
                <Input
                  type="number"
                  min="1"
                  {...register('max_attempts')}
                  className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-bold"
                  placeholder="Masalan: 1, 3, 5"
                />
                {errors.max_attempts && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.max_attempts.message as string}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label className="text-slate-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-indigo-500" /> O'tish bali (%)
                </Label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  {...register('passing_score')}
                  className="rounded-2xl border-slate-200 h-14 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-bold"
                  placeholder="Masalan: 60, 80"
                />
                {errors.passing_score && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.passing_score.message as string}
                  </p>
                )}
              </div>
            </div>

          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-2xl h-14 font-bold border-slate-200 hover:bg-slate-50 transition-all"
            >
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={assignMutation.isPending}
              className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl h-14 font-extrabold shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2"
            >
              {assignMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <PlusCircle className="w-5 h-5" />
              )}
              Topshiriq yaratish
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
