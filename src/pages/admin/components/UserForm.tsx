import React from 'react';
import { useForm } from 'react-hook-form';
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
import { Loader2, User as UserIcon, Mail, Key, Shield } from 'lucide-react';
import type { User, UserRole } from '@/types';

const userSchema = z.object({
  email: z.string().email({ message: "To'g'ri email kiriting" }),
  full_name: z.string().min(2, { message: "Ism kamida 2 ta belgidan iborat bo'lishi kerak" }),
  role: z.enum(['ADMIN', 'TEACHER', 'STUDENT']),
  password: z.string().min(6, { message: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" }).optional().or(z.literal('')),
  moodle_user_id: z.string().optional(),
});

interface UserFormProps {
  initialData?: Partial<User>;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function UserForm({ initialData, onSubmit, isLoading }: UserFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: initialData?.email || '',
      full_name: initialData?.full_name || '',
      role: initialData?.role || 'STUDENT',
      password: '',
      moodle_user_id: initialData?.moodle_user_id?.toString() || '',
    },
  });

  const selectedRole = watch('role');
  const selectedMoodleId = watch('moodle_user_id');

  // Map local roles to Moodle shortnames
  const getMoodleRole = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'manager';
      case 'TEACHER': return 'editingteacher';
      case 'STUDENT': return 'student';
      default: return undefined;
    }
  };

  const { data: moodleUsers = [], isLoading: isLoadingMoodle } = useQuery({
    queryKey: ['admin-moodle-users', selectedRole],
    queryFn: () => adminService.getMoodleUsers(getMoodleRole(selectedRole)),
  });

  const selectedMoodleUser = React.useMemo(() => 
    moodleUsers.find(u => u.moodle_user_id.toString() === selectedMoodleId),
    [moodleUsers, selectedMoodleId]
  );

  const handleMoodleUserSelect = (val: string) => {
    setValue('moodle_user_id', val);
    const user = moodleUsers.find(u => u.moodle_user_id.toString() === val);
    if (user) {
      // Auto-fill name and email if they are empty
      if (!watch('full_name')) setValue('full_name', user.fullname);
      if (!watch('email')) setValue('email', user.email);
    }
  };

  const handleFormSubmit = (data: any) => {
    const formattedData = {
      ...data,
      moodle_user_id: data.moodle_user_id ? Number(data.moodle_user_id) : undefined
    };

    if (initialData?.id && !formattedData.password) {
      const { password, ...rest } = formattedData;
      onSubmit(rest);
    } else {
      onSubmit(formattedData);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 py-4">
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="role" className="text-slate-700 font-bold flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-500" /> Foydalanuvchi roli
          </Label>
          <Select 
            defaultValue={initialData?.role || 'STUDENT'} 
            onValueChange={(val) => setValue('role', val as UserRole)}
          >
            <SelectTrigger className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all">
              <SelectValue placeholder="Rolni tanlang" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200 shadow-xl">
              <SelectItem value="ADMIN">Administrator</SelectItem>
              <SelectItem value="TEACHER">O'qituvchi</SelectItem>
              <SelectItem value="STUDENT">Talaba</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="moodle_user_id" className="text-slate-700 font-bold flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-indigo-500" /> Moodle foydalanuvchisi (ixtiyoriy)
          </Label>
          <Select 
            value={selectedMoodleId} 
            onValueChange={(val) => handleMoodleUserSelect(val || '')}
          >
            <SelectTrigger className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all text-left">
              {isLoadingMoodle ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  <span className="text-slate-400">Yuklanmoqda...</span>
                </div>
              ) : (
                <div className="truncate">
                  {selectedMoodleUser ? selectedMoodleUser.fullname : "Moodle foydalanuvchisini tanlang"}
                </div>
              )}
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200 shadow-xl max-h-64">
              {moodleUsers.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-400 italic">Ushbu rolda foydalanuvchilar topilmadi</div>
              ) : (
                moodleUsers.map((user: any) => (
                  <SelectItem key={user.moodle_user_id} value={user.moodle_user_id.toString()} className="rounded-lg">
                    <div className="flex flex-col">
                      <span className="font-bold">{user.fullname}</span>
                      <span className="text-[10px] text-slate-400">{user.email}</span>
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {selectedMoodleId && (
            <p className="text-[10px] text-slate-400 font-bold px-1">Moodle ID: {selectedMoodleId}</p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="full_name" className="text-slate-700 font-bold flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-slate-400" /> To'liq ism
          </Label>
          <Input 
            id="full_name" 
            {...register('full_name')} 
            className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all" 
            placeholder="Masalan: Eshmatov Toshmat"
          />
          {errors.full_name && <p className="text-xs text-red-500 font-medium">{errors.full_name.message as string}</p>}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="email" className="text-slate-700 font-bold flex items-center gap-2">
            <Mail className="w-4 h-4 text-slate-400" /> Email
          </Label>
          <Input 
            id="email" 
            type="email" 
            {...register('email')} 
            className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all" 
            placeholder="example@mail.com"
          />
          {errors.email && <p className="text-xs text-red-500 font-medium">{errors.email.message as string}</p>}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password" className="text-slate-700 font-bold flex items-center gap-2">
            <Key className="w-4 h-4 text-slate-400" /> {initialData?.id ? 'Yangi parol (ixtiyoriy)' : 'Parol'}
          </Label>
          <Input 
            id="password" 
            type="password" 
            {...register('password')} 
            placeholder={initialData?.id ? "O'zgartirmaslik uchun bo'sh qoldiring" : "Kamida 6 ta belgi"}
            className="rounded-xl border-slate-200 h-11 bg-slate-50/50 focus:bg-white transition-all" 
          />
          {errors.password && <p className="text-xs text-red-500 font-medium">{errors.password.message as string}</p>}
        </div>
      </div>
      
      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-12 h-12 font-bold shadow-lg shadow-indigo-100 transition-all"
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
