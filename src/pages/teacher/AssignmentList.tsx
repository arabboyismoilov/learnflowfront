import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  ClipboardList,
  Search,
  LayoutDashboard,
  BookOpen,
  FileText,
  Users,
  Plus,
  Trash2,
  Calendar,
  Clock,
  ListTodo,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import GroupAssignTestDialog from './components/GroupAssignTestDialog';
import { Link } from 'react-router-dom';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function AssignmentList() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => teacherService.getAssignments(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => teacherService.deleteAssignment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-assignments'] });
      toast.success('Topshiriq muvaffaqiyatli o\'chirildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'O\'chirishda xatolik yuz berdi' });
    }
  });


  const filteredAssignments = assignments.filter(a =>
    a.test_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.group_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('uz-UZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <DashboardLayout navItems={teacherNavItems} title="Topshiriqlar">
      <div className="flex flex-col gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Qidirish (test yoki guruh)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger
              render={
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 px-6 h-11 font-bold shadow-lg shadow-indigo-100">
                  <Plus className="w-4 h-4" /> Yangi topshiriq
                </Button>
              }
            />
            <GroupAssignTestDialog
              group={{ name: 'Yangi topshiriq', id: null }}
              isOpen={isCreateOpen}
              onClose={() => setIsCreateOpen(false)}
              showGroupSelect={true}
            />
          </Dialog>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4 pl-6">Topshiriq nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Test nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Guruh</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-center">Urinishlar</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-center">O'tish bali</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Moodle ID</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Ma'lumotlar</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Vaqt oralig'i</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Moodle Holati</TableHead>
                  <TableHead className="text-right py-4 pr-6">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={8} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                    </TableRow>
                  ))
                ) : filteredAssignments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <ClipboardList className="w-12 h-12 opacity-20" />
                        <p className="font-medium italic">Topshiriqlar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAssignments.map((assignment) => (
                    <TableRow key={assignment.id} className="hover:bg-slate-50/50 transition-colors group">
                      <TableCell className="py-4 pl-6 max-w-[200px]">
                        {assignment.name ? (
                          <span className="font-bold text-slate-700 truncate block" title={assignment.name}>{assignment.name}</span>
                        ) : (
                          <span className="text-slate-300 italic text-sm">Nomsiz</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4 max-w-[200px]">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-slate-900 leading-tight truncate" title={assignment.test_title}>{assignment.test_title}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Test ID: {assignment.test_id}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="font-bold text-slate-700">{assignment.group_name}</span>
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-sm">
                          {assignment.max_attempts || 1}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-100">
                          {assignment.passing_score}%
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        {assignment.moodle_assignment_id ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200">
                            ID: {assignment.moodle_assignment_id}
                          </span>
                        ) : (
                          <span className="text-slate-300 text-xs italic">Ulangan emas</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                            <ListTodo className="w-3 h-3 text-indigo-500" /> {assignment.question_count || 0} ta savol
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
                            <Clock className="w-3 h-3" /> {assignment.duration_minutes || 0} daqiqa
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1 text-xs">
                          <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                            <Calendar className="w-3.5 h-3.5" /> {formatDate(assignment.start_time)}
                          </div>
                          <div className="flex items-center gap-1.5 text-rose-600 font-bold">
                            <Clock className="w-3.5 h-3.5" /> {formatDate(assignment.end_time)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {assignment.is_synced ? (
                          <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[10px] uppercase bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 w-fit">
                            <CheckCircle2 className="w-3 h-3" /> Sinxronlangan
                          </div>
                        ) : (
                          <span className="text-slate-300 text-[10px] font-bold uppercase tracking-wider">Kutilmoqda</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/teacher/assignments/${assignment.id}/results`}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-xl border-slate-200 hover:bg-slate-50 hover:text-indigo-600 font-bold flex items-center gap-2"
                            >
                              <BarChart3 className="w-4 h-4" /> Natijalar
                            </Button>
                          </Link>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm('Ushbu topshiriqni o\'chirmoqchimisiz?')) {
                                deleteMutation.mutate(assignment.id);
                              }
                            }}
                            disabled={deleteMutation.isPending}
                            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
