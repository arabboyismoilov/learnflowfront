import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
import { 
  Users, 
  X, 
  Search,
  Loader2,
  Trash2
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

interface GroupTeachersListProps {
  group: Group;
  isOpen: boolean;
  onClose: () => void;
}

export default function GroupTeachersList({ group, isOpen, onClose }: GroupTeachersListProps) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');

  // Fetch group teachers
  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['group-teachers', group.id],
    queryFn: () => adminService.getGroupTeachers(group.id),
    enabled: isOpen,
  });

  // Remove teacher mutation
  const removeTeacherMutation = useMutation({
    mutationFn: (teacherId: number) => adminService.removeTeacherFromGroup(group.id, teacherId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-teachers', group.id] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success('O\'qituvchi guruhdan chiqarildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Chiqarishda xatolik yuz berdi' });
    }
  });

  const filteredTeachers = teachers.filter(teacher => 
    teacher.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
        <DialogHeader className="p-8 bg-gradient-to-r from-slate-800 to-slate-900 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black tracking-tight">{group.name}</DialogTitle>
              <p className="text-slate-400 font-medium opacity-90">Guruhga biriktirilgan o'qituvchilar ro'yxati</p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-6 flex-1 overflow-hidden flex flex-col">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <Input 
              placeholder="Guruh ichidan qidirish..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-lg"
            />
          </div>

          <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-100 shadow-inner bg-slate-50/30">
            <Table>
              <TableHeader className="bg-white sticky top-0 z-10 shadow-sm">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="font-bold text-slate-500 py-5 pl-6">O'qituvchi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-5">Email</TableHead>
                  <TableHead className="text-right py-5 pr-6">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={3} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                    </TableRow>
                  ))
                ) : filteredTeachers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Users className="w-8 h-8 text-slate-300" />
                        <p className="text-slate-400 font-medium text-lg italic">O'qituvchilar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <TableRow key={teacher.id} className="hover:bg-slate-50/80 transition-colors group">
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">
                            {teacher.full_name.charAt(0)}
                          </div>
                          <div className="font-bold text-slate-900">{teacher.full_name}</div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-sm text-slate-600">
                        {teacher.email}
                      </TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => {
                            if (confirm(`Rostdan ham ${teacher.full_name}ni guruhdan chiqarmoqchimisiz?`)) {
                              removeTeacherMutation.mutate(teacher.id);
                            }
                          }}
                          className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl h-10 w-10 transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Jami: {filteredTeachers.length} ta o'qituvchi
          </p>
          <Button variant="ghost" onClick={onClose} className="rounded-xl font-bold text-slate-600 hover:bg-slate-200">
            Yopish
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
