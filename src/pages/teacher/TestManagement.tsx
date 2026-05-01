import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  FileText,
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  ListTodo,
  Clock,
  Target,
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  BarChart3,
  Users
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
import TestForm from './components/TestForm';
import TestAssignForm from './components/TestAssignForm';
import type { Test, Subject } from '@/types';
import { Link } from 'react-router-dom';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function TestManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [editingTest, setEditingTest] = React.useState<Test | null>(null);
  const [assigningTest, setAssigningTest] = React.useState<Test | null>(null);

  // Fetch tests
  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['tests'],
    queryFn: () => teacherService.getTests(),
  });

  // Fetch subjects for form
  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => teacherService.getSubjects(),
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => teacherService.createTest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setIsCreateOpen(false);
      toast.success('Test muvaffaqiyatli yaratildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yaratishda xatolik yuz berdi' });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => teacherService.updateTest(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setEditingTest(null);
      toast.success('Test ma\'lumotlari yangilandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yangilashda xatolik yuz berdi' });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => teacherService.deleteTest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      toast.success('Test o\'chirib tashlandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'O\'chirishda xatolik yuz berdi' });
    }
  });

  // Assign mutation
  const assignMutation = useMutation({
    mutationFn: (data: any) => teacherService.createAssignment(data),
    onSuccess: () => {
      setAssigningTest(null);
      toast.success('Test muvaffaqiyatli tayinlandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Topshiriq yaratishda xatolik yuz berdi' });
    }
  });

  const filteredTests = tests.filter(test =>
    test.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout navItems={teacherNavItems} title="Testlar boshqaruvi">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Testlarni qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger
              render={
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 px-5 font-bold shadow-lg shadow-indigo-100">
                  <Plus className="w-4 h-4" /> Yangi test yaratish
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle>Yangi test yaratish</DialogTitle>
                <DialogDescription>
                  Savollar to'plami uchun test qobig'ini yarating.
                </DialogDescription>
              </DialogHeader>
              <TestForm
                subjects={subjects}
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
                <TableHead className="font-bold text-slate-500 py-4">Test nomi</TableHead>
                <TableHead className="font-bold text-slate-500 py-4">Fan</TableHead>
                <TableHead className="font-bold text-slate-500 py-4">Vaqt</TableHead>
                <TableHead className="font-bold text-slate-500 py-4 text-center">Savollar</TableHead>
                <TableHead className="text-right py-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                  </TableRow>
                ))
              ) : filteredTests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-slate-400 italic font-medium">
                    Testlar topilmadi
                  </TableCell>
                </TableRow>
              ) : (
                filteredTests.map((test) => (
                  <TableRow key={test.id} className="hover:bg-slate-50/50 transition-colors group">
                    <TableCell className="font-bold text-slate-900 py-4">{test.title}</TableCell>
                    <TableCell className="text-slate-500 py-4">
                      {test.subject_name || subjects.find(s => s.id === test.subject_id)?.name || `ID: ${test.subject_id}`}
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                          <Clock className="w-3 h-3 text-indigo-500" /> {test.duration_minutes} daqiqa
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                        <ListTodo className="w-3 h-3" /> {test.question_count || 0} ta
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
                        <DropdownMenuContent align="end" className="w-52 rounded-xl p-1.5 shadow-xl border-slate-200">
                          <DropdownMenuItem
                            render={
                              <Link to={`/teacher/tests/${test.id}/questions`} className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5">
                                <ListTodo className="w-4 h-4 text-slate-400" /> Savollarni boshqarish
                              </Link>
                            }
                          />
                          <DropdownMenuItem
                            onClick={() => setAssigningTest(test)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <ClipboardList className="w-4 h-4 text-slate-400" /> Topshiriq yaratish
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setEditingTest(test)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <Edit2 className="w-4 h-4 text-slate-400" /> Tahrirlash
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              if (confirm('Ushbu testni o\'chirmoqchimisiz?')) {
                                deleteMutation.mutate(test.id);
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
            Jami: {filteredTests.length} ta test
          </p>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingTest} onOpenChange={(open) => !open && setEditingTest(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Test ma'lumotlarini tahrirlash</DialogTitle>
            <DialogDescription>
              Kerakli o'zgarishlarni kiriting va saqlash tugmasini bosing.
            </DialogDescription>
          </DialogHeader>
          {editingTest && (
            <TestForm
              subjects={subjects}
              initialData={editingTest}
              onSubmit={(data) => updateMutation.mutate({ id: editingTest.id, data })}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Assign Dialog */}
      <Dialog open={!!assigningTest} onOpenChange={(open) => !open && setAssigningTest(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Guruhga topshiriq yaratish</DialogTitle>
            <DialogDescription>
              Ushbu testni qaysi guruh topshirishi kerakligini va vaqtlarini belgilang.
            </DialogDescription>
          </DialogHeader>
          {assigningTest && (
            <TestAssignForm
              test={assigningTest}
              onSubmit={(data) => assignMutation.mutate(data)}
              isLoading={assignMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
