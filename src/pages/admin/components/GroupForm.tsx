import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Group } from '@/types';

const groupSchema = z.object({
  name: z.string().min(2, { message: "Guruh nomi kamida 2 ta belgidan iborat bo'lishi kerak" }),
  description: z.string().optional(),
});

interface GroupFormProps {
  initialData?: Partial<Group>;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function GroupForm({ initialData, onSubmit, isLoading }: GroupFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="name">Guruh nomi</Label>
          <Input id="name" {...register('name')} placeholder="Masalan: 411-20" className="rounded-xl border-slate-200" />
          {errors.name && <p className="text-xs text-red-500">{errors.name.message as string}</p>}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="description">Tavsif (ixtiyoriy)</Label>
          <Textarea 
            id="description" 
            {...register('description')} 
            placeholder="Guruh haqida qo'shimcha ma'lumot..."
            className="rounded-xl border-slate-200 min-h-[100px]" 
          />
          {errors.description && <p className="text-xs text-red-500">{errors.description.message as string}</p>}
        </div>
      </div>
      
      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8"
        >
          {isLoading ? 'Saqlanmoqda...' : (initialData?.id ? 'Yangilash' : 'Yaratish')}
        </Button>
      </div>
    </form>
  );
}
