import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RefreshCw, Loader2, ExternalLink } from 'lucide-react';
import type { Test } from '@/types';

const assignSchema = z.object({
  group_id: z.string().min(1, 'Guruhni tanlang'),
  moodle_assignment_id: z.string().optional(),
  start_time: z.string().min(1, 'Boshlanish vaqtini kiriting'),
  end_time: z.string().min(1, 'Tugash vaqtini kiriting'),
  max_attempts: z.string().min(1, 'Urinishlar sonini kiriting'),
  passing_score: z.string().min(1, 'O\'tish balini kiriting'),
});

type AssignFormValues = z.infer<typeof assignSchema>;

interface TestAssignFormProps {
  onSubmit: (data: any) => void;
  isLoading: boolean;
  test: Test;
}

export default function TestAssignForm({ onSubmit, isLoading, test }: TestAssignFormProps) {
  const { data: groups = [], isLoading: isLoadingGroups } = useQuery({
    queryKey: ['teacher-groups'],
    queryFn: () => teacherService.getGroups(),
  });

  const { data: moodleAssignments = [], isLoading: isLoadingMoodle } = useQuery({
    queryKey: ['moodle-assignments', test.subject_id],
    queryFn: () => teacherService.getMoodleAssignments(test.subject_id),
    enabled: !!test.subject_id,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AssignFormValues>({
    resolver: zodResolver(assignSchema),
    defaultValues: {
      group_id: '',
      moodle_assignment_id: '',
      start_time: '',
      end_time: '',
      max_attempts: '1',
      passing_score: '60',
    },
  });

  const handleFormSubmit = (values: AssignFormValues) => {
    onSubmit({
      test_id: test.id,
      group_id: Number(values.group_id),
      moodle_assignment_id: values.moodle_assignment_id ? Number(values.moodle_assignment_id) : undefined,
      start_time: new Date(values.start_time).toISOString(),
      end_time: new Date(values.end_time).toISOString(),
      max_attempts: Number(values.max_attempts),
      passing_score: Number(values.passing_score),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 py-4">
      <div className="space-y-4">
        <div className="grid gap-2">
          <Label className="text-slate-700 font-bold">Guruh</Label>
          <Select onValueChange={(val: string | null) => setValue('group_id', val || '')}>
            <SelectTrigger className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all">
              <SelectValue placeholder="Guruhni tanlang" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200">
              {isLoadingGroups ? (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                </div>
              ) : groups.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-400 italic">Guruhlar topilmadi</div>
              ) : (
                groups.map((group) => (
                  <SelectItem key={group.id} value={group.id.toString()} className="rounded-lg">
                    {group.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {errors.group_id && <p className="text-xs text-red-500 font-medium">{errors.group_id.message}</p>}
        </div>

        <div className="grid gap-2">
          <Label className="text-slate-700 font-bold flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-indigo-500" /> Moodle topshiriq (ixtiyoriy)
          </Label>
          <Select onValueChange={(val: string | null) => setValue('moodle_assignment_id', val || '')}>
            <SelectTrigger className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all">
              {isLoadingMoodle ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  <span>Yuklanmoqda...</span>
                </div>
              ) : (
                <SelectValue placeholder="Moodle topshirig'ini tanlang" />
              )}
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200">
              {moodleAssignments.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-400 italic">Moodle topshiriqlari topilmadi</div>
              ) : (
                moodleAssignments.map((ma: any) => (
                  <SelectItem key={ma.moodle_assignment_id} value={ma.moodle_assignment_id.toString()} className="rounded-lg">
                    {ma.moodle_assignment_name} (ID: {ma.moodle_assignment_id})
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label className="text-slate-700 font-bold">Boshlanish vaqti</Label>
            <Input
              type="datetime-local"
              {...register('start_time')}
              className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all"
            />
            {errors.start_time && <p className="text-xs text-red-500 font-medium">{errors.start_time.message}</p>}
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-700 font-bold">Tugash vaqti</Label>
            <Input
              type="datetime-local"
              {...register('end_time')}
              className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all"
            />
            {errors.end_time && <p className="text-xs text-red-500 font-medium">{errors.end_time.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label className="text-slate-700 font-bold">Maksimal urinishlar</Label>
            <Input
              type="number"
              {...register('max_attempts')}
              className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all"
            />
            {errors.max_attempts && <p className="text-xs text-red-500 font-medium">{errors.max_attempts.message}</p>}
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-700 font-bold">O'tish bali (%)</Label>
            <Input
              type="number"
              {...register('passing_score')}
              className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all"
            />
            {errors.passing_score && <p className="text-xs text-red-500 font-medium">{errors.passing_score.message}</p>}
          </div>
        </div>

      </div>

      <div className="pt-4">
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-12 font-bold shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
        >
          {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
          Topshiriq yaratish
        </Button>
      </div>
    </form>
  );
}
