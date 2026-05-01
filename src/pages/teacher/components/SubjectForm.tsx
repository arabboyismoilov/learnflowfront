import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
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
import { Loader2, Globe } from 'lucide-react';
import type { Subject } from '@/types';

const subjectSchema = z.object({
  name: z.string().min(2, { message: "Fan nomi kamida 2 ta belgidan iborat bo'lishi kerak" }),
  moodle_course_id: z.string().optional(),
});

interface SubjectFormProps {
  initialData?: Partial<Subject>;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  isAdmin?: boolean;
}

export default function SubjectForm({ initialData, onSubmit, isLoading, isAdmin }: SubjectFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: initialData?.name || '',
      moodle_course_id: initialData?.moodle_course_id?.toString() || '',
    },
  });

  const { data: moodleCourses = [], isLoading: isLoadingCourses } = useQuery({
    queryKey: ['admin-moodle-courses'],
    queryFn: () => adminService.getMoodleCourses(),
    enabled: !!isAdmin,
  });

  const selectedMoodleId = useWatch({
    control,
    name: 'moodle_course_id',
  });

  const selectedCourse = React.useMemo(() => 
    moodleCourses.find(c => c.moodle_course_id.toString() === selectedMoodleId),
    [moodleCourses, selectedMoodleId]
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
      <div className="grid gap-4 py-4">
        {isAdmin && (
          <div className="grid gap-2">
            <Label htmlFor="moodle_course_id" className="text-slate-700 font-bold flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-500" /> Moodle Kursi (Sinxronizatsiya uchun)
            </Label>
            <Select 
              value={selectedMoodleId} 
              onValueChange={(val) => setValue('moodle_course_id', val)}
            >
              <SelectTrigger className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all text-left">
                {isLoadingCourses ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                    <span>Kurslar yuklanmoqda...</span>
                  </div>
                ) : (
                  <div className="truncate">
                    {selectedCourse ? selectedCourse.moodle_course_name : "Moodle kursini tanlang"}
                  </div>
                )}
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200">
                {moodleCourses.length === 0 ? (
                  <div className="p-4 text-center text-sm text-slate-400 italic">Moodle kurslari topilmadi</div>
                ) : (
                  moodleCourses.map((course) => (
                    <SelectItem key={course.moodle_course_id} value={course.moodle_course_id.toString()} className="rounded-lg">
                      {course.moodle_course_name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {selectedMoodleId && (
              <p className="text-[10px] text-slate-400 font-bold px-1">Selected ID: {selectedMoodleId}</p>
            )}
          </div>
        )}

        <div className="grid gap-2">
          <Label htmlFor="name" className="text-slate-700 font-bold">Fan nomi</Label>
          <Input 
            id="name" 
            {...register('name')} 
            placeholder="Masalan: Oliy matematika" 
            className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all" 
          />
          {errors.name && <p className="text-xs text-red-500 font-medium">{errors.name.message as string}</p>}
        </div>
      </div>
      
      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-10 h-12 font-bold shadow-lg shadow-indigo-100 transition-all"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saqlanmoqda...</span>
            </div>
          ) : (
            initialData?.id ? 'Yangilash' : 'Yaratish'
          )}
        </Button>
      </div>
    </form>
  );
}
