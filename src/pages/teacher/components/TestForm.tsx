import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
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
import type { Test, Subject } from '@/types';
import { Loader2 } from 'lucide-react';

const testSchema = z.object({
  title: z.string().min(2, { message: "Test nomi kamida 2 ta belgidan iborat bo'lishi kerak" }),
  subject_id: z.string().min(1, { message: "Fanni tanlang" }),
  duration_minutes: z.string().min(1, { message: "Vaqtni kiriting" }),
});

interface TestFormProps {
  subjects: Subject[];
  initialData?: Partial<Test>;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function TestForm({ subjects, initialData, onSubmit, isLoading }: TestFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(testSchema),
    defaultValues: {
      title: initialData?.title || '',
      subject_id: initialData?.subject_id?.toString() || '',
      duration_minutes: initialData?.duration_minutes?.toString() || '45',
    },
  });

  const selectedSubjectId = useWatch({
    control,
    name: 'subject_id',
  });

  const handleFormSubmit = (data: any) => {
    const formattedData = {
      title: data.title,
      description: initialData?.description || '',
      subject_id: Number(data.subject_id),
      duration_minutes: Number(data.duration_minutes),
    };
    onSubmit(formattedData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="title">Test nomi</Label>
          <Input id="title" {...register('title')} placeholder="Masalan: 1-oraliq nazorat" className="rounded-xl border-slate-200" />
          {errors.title && <p className="text-xs text-red-500">{errors.title.message as string}</p>}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="subject_id">Fan</Label>
          <Select 
            defaultValue={initialData?.subject_id?.toString()} 
            onValueChange={(val) => {
              setValue('subject_id', val);
            }}
          >
            <SelectTrigger className="rounded-xl border-slate-200">
              <SelectValue placeholder="Fanni tanlang" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200">
              {subjects.map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.subject_id && <p className="text-xs text-red-500">{errors.subject_id.message as string}</p>}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="duration_minutes">Vaqt (daqiqa)</Label>
          <Input id="duration_minutes" type="number" {...register('duration_minutes')} className="rounded-xl border-slate-200" />
          {errors.duration_minutes && <p className="text-xs text-red-500">{errors.duration_minutes.message as string}</p>}
        </div>
      </div>
      
      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 font-bold"
        >
          {isLoading ? 'Saqlanmoqda...' : (initialData?.id ? 'Yangilash' : 'Yaratish')}
        </Button>
      </div>
    </form>
  );
}
