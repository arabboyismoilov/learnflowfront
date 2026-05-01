import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
import { 
  UserPlus, 
  Search,
  Loader2,
  Check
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

interface AddStudentDialogProps {
  group: Group;
  isOpen: boolean;
  onClose: () => void;
}

export default function AddStudentDialog({ group, isOpen, onClose }: AddStudentDialogProps) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');

  // Fetch group students (to check who is already added)
  const { data: currentStudents = [] } = useQuery({
    queryKey: ['group-students', group.id],
    queryFn: () => adminService.getGroupStudents(group.id),
    enabled: isOpen,
  });

  // Fetch all students
  const { data: allStudents = [], isLoading } = useQuery({
    queryKey: ['all-students'],
    queryFn: () => adminService.getUsers('STUDENT'),
    enabled: isOpen,
  });

  // Add student mutation
  const addStudentMutation = useMutation({
    mutationFn: (studentId: number) => adminService.addStudentToGroup(group.id, studentId),
    onSuccess: (_, studentId) => {
      queryClient.invalidateQueries({ queryKey: ['group-students', group.id] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success('Talaba muvaffaqiyatli qo\'shildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Qo\'shishda xatolik yuz berdi' });
    }
  });

  const filteredStudents = allStudents.filter(student => 
    student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isStudentInGroup = (studentId: number) => {
    return currentStudents.some(s => s.id === studentId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
        <DialogHeader className="p-8 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black tracking-tight">{group.name}ga talaba qo'shish</DialogTitle>
              <p className="text-indigo-100 font-medium opacity-90">Tizimdagi talabalar orasidan qidirib toping va guruhga biriktiring</p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-6 flex-1 overflow-hidden flex flex-col">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <Input 
              placeholder="Talaba ismi, emaili yoki kodi orqali qidirish..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-lg"
            />
          </div>

          <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-100 shadow-inner bg-slate-50/30">
            <Table>
              <TableHeader className="bg-white sticky top-0 z-10 shadow-sm">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="font-bold text-slate-500 py-5 pl-6">Talaba ma'lumotlari</TableHead>
                  <TableHead className="font-bold text-slate-500 py-5">Talaba kodi (ID)</TableHead>
                  <TableHead className="text-right py-5 pr-6">Amal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={3} className="py-8 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-indigo-200 animate-bounce"></div>
                          <div className="w-2 h-2 rounded-full bg-indigo-300 animate-bounce [animation-delay:-0.15s]"></div>
                          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]"></div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
                          <Search className="w-8 h-8" />
                        </div>
                        <p className="text-slate-400 font-medium text-lg italic">Talabalar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((student) => {
                    const alreadyIn = isStudentInGroup(student.id);
                    const isPending = addStudentMutation.isPending && addStudentMutation.variables === student.id;
                    
                    return (
                      <TableRow key={student.id} className="hover:bg-slate-50/80 transition-colors group">
                        <TableCell className="py-4 pl-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                              {student.full_name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{student.full_name}</div>
                              <div className="text-xs text-slate-500">{student.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4 font-mono text-sm text-slate-600">
                          {student.student_code || <span className="text-slate-300 italic text-xs">mavjud emas</span>}
                        </TableCell>
                        <TableCell className="text-right py-4 pr-6">
                          {alreadyIn ? (
                            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold border border-emerald-100">
                              <Check className="w-3 h-3" /> Qo'shilgan
                            </div>
                          ) : (
                            <Button 
                              onClick={() => addStudentMutation.mutate(student.id)}
                              disabled={isPending}
                              className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl gap-2 px-5 py-2 font-bold transition-all border border-indigo-100 hover:border-indigo-600"
                            >
                              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                              Guruhga qo'shish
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
            Jami: {filteredStudents.length} ta talaba mavjud
          </p>
          <Button onClick={onClose} variant="ghost" className="rounded-xl font-bold text-slate-600 hover:bg-slate-200">
            Yopish
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
