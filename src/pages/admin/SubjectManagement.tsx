import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { 
  BookOpen, 
  Plus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2,
  ExternalLink,
  LayoutDashboard,
  Users,
  UserCheck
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import SubjectForm from '../teacher/components/SubjectForm'; // Reusing the form
import type { Subject } from '@/types';

const adminNavItems = [
  { label: 'Foydalanuvchilar', href: '/admin/users', icon: Users },
  { label: 'Guruhlar', href: '/admin/groups', icon: UserCheck },
  { label: 'Fanlar', href: '/admin/subjects', icon: BookOpen },
];

export default function SubjectManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [editingSubject, setEditingSubject] = React.useState<Subject | null>(null);

  // Fetch subjects
  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['admin-subjects'],
    queryFn: () => adminService.getSubjects(),
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => adminService.createSubject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subjects'] });
      setIsCreateOpen(false);
      toast.success('Fan muvaffaqiyatli qo\'shildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Qo\'shishda xatolik yuz berdi' });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminService.updateSubject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subjects'] });
      setEditingSubject(null);
      toast.success('Fan ma\'lumotlari yangilandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yangilashda xatolik yuz berdi' });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteSubject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subjects'] });
      toast.success('Fan o\'chirib tashlandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'O\'chirishda xatolik yuz berdi' });
    }
  });

  const filteredSubjects = subjects.filter(subject => 
    subject.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout navItems={adminNavItems} title="Fanlar boshqaruvi">
      <div className="flex flex-col gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Fanlarni qidirish..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>
          
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger
              render={
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 px-6 h-11 font-bold shadow-lg shadow-indigo-100">
                  <Plus className="w-4 h-4" /> Yangi fan qo'shish
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle>Yangi fan qo'shish</DialogTitle>
                <DialogDescription>
                  Tizimga yangi fan ma'lumotlarini kiriting.
                </DialogDescription>
              </DialogHeader>
              <SubjectForm 
                isAdmin={true}
                onSubmit={(data) => {
                    const formattedData = {
                        ...data,
                        moodle_course_id: data.moodle_course_id ? Number(data.moodle_course_id) : undefined
                    };
                    createMutation.mutate(formattedData);
                }} 
                isLoading={createMutation.isPending} 
              />
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4 pl-6">Fan nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Moodle ID</TableHead>
                  <TableHead className="text-right py-4 pr-6">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                    </TableRow>
                  ))
                ) : filteredSubjects.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <BookOpen className="w-12 h-12 opacity-20" />
                        <p className="font-medium italic">Fanlar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubjects.map((subject) => (
                    <TableRow key={subject.id} className="hover:bg-slate-50/50 transition-colors group">
                      <TableCell className="font-bold text-slate-900 py-4 pl-6">{subject.name}</TableCell>
                      <TableCell className="py-4">
                        {subject.moodle_course_id ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
                            <ExternalLink className="w-3 h-3" /> ID: {subject.moodle_course_id}
                          </span>
                        ) : (
                          <span className="text-slate-300 text-xs">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-full">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-48 rounded-xl p-1.5 shadow-xl border-slate-200">
                            <DropdownMenuItem 
                              onClick={() => setEditingSubject(subject)}
                              className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                            >
                              <Edit2 className="w-4 h-4 text-slate-400" /> Tahrirlash
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => {
                                if (confirm('Ushbu fanni o\'chirmoqchimisiz?')) {
                                  deleteMutation.mutate(subject.id);
                                }
                              }}
                              className="flex items-center gap-2 text-red-600 focus:text-red-600 focus:bg-red-50 rounded-lg cursor-pointer py-2.5"
                            >
                              <Trash2 className="w-4 h-4" /> O'chirish
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">
              Jami: {filteredSubjects.length} ta fan
            </p>
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingSubject} onOpenChange={(open) => !open && setEditingSubject(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Fan ma'lumotlarini tahrirlash</DialogTitle>
            <DialogDescription>
              Kerakli o'zgarishlarni kiriting va saqlash tugmasini bosing.
            </DialogDescription>
          </DialogHeader>
          {editingSubject && (
            <SubjectForm 
              isAdmin={true}
              initialData={editingSubject} 
              onSubmit={(data) => {
                const formattedData = {
                    ...data,
                    moodle_course_id: data.moodle_course_id ? Number(data.moodle_course_id) : undefined
                };
                updateMutation.mutate({ id: editingSubject.id, data: formattedData });
              }}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
