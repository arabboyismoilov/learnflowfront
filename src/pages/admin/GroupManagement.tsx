import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  Layers,
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Users as UsersIcon,
  UserPlus,
  BookOpen,
  UserCheck,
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
import GroupForm from './components/GroupForm';
import GroupStudentsList from './components/GroupStudentsList';
import AddStudentDialog from './components/AddStudentDialog';
import GroupTeachersList from './components/GroupTeachersList';
import AddTeacherDialog from './components/AddTeacherDialog';

import { LayoutDashboard, Users } from 'lucide-react';
import type { Group } from '@/types';


const adminNavItems = [
  { label: 'Foydalanuvchilar', href: '/admin/users', icon: Users },
  { label: 'Guruhlar', href: '/admin/groups', icon: UserCheck },
  { label: 'Fanlar', href: '/admin/subjects', icon: BookOpen },
];


export default function GroupManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [editingGroup, setEditingGroup] = React.useState<Group | null>(null);
  const [viewingStudentsGroup, setViewingStudentsGroup] = React.useState<Group | null>(null);
  const [addingStudentGroup, setAddingStudentGroup] = React.useState<Group | null>(null);
  const [viewingTeachersGroup, setViewingTeachersGroup] = React.useState<Group | null>(null);
  const [addingTeacherGroup, setAddingTeacherGroup] = React.useState<Group | null>(null);



  // Fetch groups
  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => adminService.getGroups(),
  });

  // Create group mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => adminService.createGroup(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      setIsCreateOpen(false);
      toast.success('Guruh muvaffaqiyatli yaratildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yaratishda xatolik yuz berdi' });
    }
  });

  // Update group mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminService.updateGroup(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      setEditingGroup(null);
      toast.success('Guruh ma\'lumotlari yangilandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yangilashda xatolik yuz berdi' });
    }
  });

  // Delete group mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteGroup(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success('Guruh o\'chirib tashlandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'O\'chirishda xatolik yuz berdi' });
    }
  });

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout navItems={adminNavItems} title="Guruhlar boshqaruvi">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Guruhlarni qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger
              render={
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 px-5">
                  <Plus className="w-4 h-4" /> Yangi guruh
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle>Yangi guruh yaratish</DialogTitle>
                <DialogDescription>
                  Akademik guruh ma'lumotlarini kiriting.
                </DialogDescription>
              </DialogHeader>
              <GroupForm
                onSubmit={(data) => createMutation.mutate(data)}
                isLoading={createMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-slate-500 py-4">Guruh nomi</TableHead>
                <TableHead className="font-bold text-slate-500 py-4">Tavsif</TableHead>
                <TableHead className="font-bold text-slate-500 py-4 text-center">Talabalar soni</TableHead>
                <TableHead className="text-right py-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                  </TableRow>
                ))
              ) : filteredGroups.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-slate-400 italic font-medium">
                    Guruhlar topilmadi
                  </TableCell>
                </TableRow>
              ) : (
                filteredGroups.map((group) => (
                  <TableRow key={group.id} className="hover:bg-slate-50/50 transition-colors group">
                    <TableCell className="font-bold text-slate-900 py-4">{group.name}</TableCell>
                    <TableCell className="text-slate-500 py-4 max-w-xs truncate">{group.description || '-'}</TableCell>
                    <TableCell className="text-center py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                        <UsersIcon className="w-3 h-3" /> {group.student_count || 0}
                      </span>
                    </TableCell>
                    <TableCell className="text-right py-4">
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
                            onClick={() => setViewingStudentsGroup(group)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <UsersIcon className="w-4 h-4 text-slate-400" /> Talabalar ro'yxati
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setAddingStudentGroup(group)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <UserPlus className="w-4 h-4 text-slate-400" /> Talaba qo'shish
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => setViewingTeachersGroup(group)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <UsersIcon className="w-4 h-4 text-slate-400" /> O'qituvchilar ro'yxati
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setAddingTeacherGroup(group)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <UserPlus className="w-4 h-4 text-slate-400" /> O'qituvchi qo'shish
                          </DropdownMenuItem>


                          <DropdownMenuItem
                            onClick={() => setEditingGroup(group)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <Edit2 className="w-4 h-4 text-slate-400" /> Tahrirlash
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              if (confirm('Ushbu guruhni o\'chirmoqchimisiz?')) {
                                deleteMutation.mutate(group.id);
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
            Jami: {filteredGroups.length} ta guruh
          </p>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingGroup} onOpenChange={(open) => !open && setEditingGroup(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Guruh ma'lumotlarini tahrirlash</DialogTitle>
            <DialogDescription>
              Kerakli o'zgarishlarni kiriting va saqlash tugmasini bosing.
            </DialogDescription>
          </DialogHeader>
          {editingGroup && (
            <GroupForm
              initialData={editingGroup}
              onSubmit={(data) => updateMutation.mutate({ id: editingGroup.id, data })}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Students List Dialog */}
      {viewingStudentsGroup && (
        <GroupStudentsList
          group={viewingStudentsGroup}
          isOpen={!!viewingStudentsGroup}
          onClose={() => setViewingStudentsGroup(null)}
        />
      )}
      {/* Add Student Dialog */}
      {addingStudentGroup && (
        <AddStudentDialog
          group={addingStudentGroup}
          isOpen={!!addingStudentGroup}
          onClose={() => setAddingStudentGroup(null)}
        />
      )}
      {/* Teachers List Dialog */}
      {viewingTeachersGroup && (
        <GroupTeachersList
          group={viewingTeachersGroup}
          isOpen={!!viewingTeachersGroup}
          onClose={() => setViewingTeachersGroup(null)}
        />
      )}
      {/* Add Teacher Dialog */}
      {addingTeacherGroup && (
        <AddTeacherDialog
          group={addingTeacherGroup}
          isOpen={!!addingTeacherGroup}
          onClose={() => setAddingTeacherGroup(null)}
        />
      )}
    </DashboardLayout>


  );
}
