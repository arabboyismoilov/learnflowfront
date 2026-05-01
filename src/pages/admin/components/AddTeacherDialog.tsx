import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
import {
  UserPlus,
  Search,
  Loader2,
  Check,
  User as UserIcon
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import type { User, Group } from '@/types';

interface AddTeacherDialogProps {
  group: Group;
  isOpen: boolean;
  onClose: () => void;
}

export default function AddTeacherDialog({ group, isOpen, onClose }: AddTeacherDialogProps) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');

  // Fetch group teachers (to check who is already added)
  const { data: currentTeachers = [] } = useQuery({
    queryKey: ['group-teachers', group.id],
    queryFn: () => adminService.getGroupTeachers(group.id),
    enabled: isOpen,
  });

  // Fetch all teachers
  const { data: allTeachers = [], isLoading } = useQuery({
    queryKey: ['all-teachers'],
    queryFn: () => adminService.getUsers('TEACHER'),
    enabled: isOpen,
  });

  // Assign teacher mutation
  const assignTeacherMutation = useMutation({
    mutationFn: (teacherId: number) => adminService.assignTeacherToGroup(group.id, teacherId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-teachers', group.id] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success('O\'qituvchi muvaffaqiyatli tayinlandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Topshiriqda xatolik yuz berdi' });
    }
  });

  const filteredTeachers = allTeachers.filter(teacher =>
    teacher.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isTeacherInGroup = (teacherId: number) => {
    return currentTeachers.some(t => t.id === teacherId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
        <DialogHeader className="p-8 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black tracking-tight">{group.name}ga o'qituvchi tayinlash</DialogTitle>
              <p className="text-emerald-100 font-medium opacity-90">Guruhga dars beruvchi o'qituvchini tanlang</p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-6 flex-1 overflow-hidden flex flex-col">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
            <Input
              placeholder="O'qituvchi ismi yoki emaili orqali qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 transition-all text-lg"
            />
          </div>

          <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-100 shadow-inner bg-slate-50/30">
            <Table>
              <TableHeader className="bg-white sticky top-0 z-10 shadow-sm">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="font-bold text-slate-500 py-5 pl-6">O'qituvchi ma'lumotlari</TableHead>
                  <TableHead className="font-bold text-slate-500 py-5">Email</TableHead>
                  <TableHead className="text-right py-5 pr-6">Amal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={3} className="py-8 text-center">
                        <Loader2 className="w-6 h-6 animate-spin text-emerald-500 mx-auto" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filteredTeachers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <p className="text-slate-400 font-medium text-lg italic">O'qituvchilar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTeachers.map((teacher) => {
                    const alreadyIn = isTeacherInGroup(teacher.id);
                    const isPending = assignTeacherMutation.isPending && assignTeacherMutation.variables === teacher.id;

                    return (
                      <TableRow key={teacher.id} className="hover:bg-slate-50/80 transition-colors group">
                        <TableCell className="py-4 pl-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-sm">
                              {teacher.full_name.charAt(0)}
                            </div>
                            <div className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{teacher.full_name}</div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4 text-sm text-slate-600">
                          {teacher.email}
                        </TableCell>
                        <TableCell className="text-right py-4 pr-6">
                          {alreadyIn ? (
                            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold border border-emerald-100">
                              <Check className="w-3 h-3" /> Tayinlangan
                            </div>
                          ) : (
                            <Button
                              onClick={() => assignTeacherMutation.mutate(teacher.id)}
                              disabled={isPending}
                              className="bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl gap-2 px-5 py-2 font-bold transition-all border border-emerald-100"
                            >
                              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                              Guruhga biriktirish
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Jami: {filteredTeachers.length} ta o'qituvchi mavjud
          </p>
          <Button onClick={onClose} variant="ghost" className="rounded-xl font-bold text-slate-600 hover:bg-slate-200">
            Yopish
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
