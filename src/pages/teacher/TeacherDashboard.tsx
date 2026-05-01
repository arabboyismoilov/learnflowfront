import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  BookOpen,
  FileText,
  ClipboardList,
  LayoutDashboard,
  Users,
  History,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { teacherService } from '@/api/teacher';
import { useAuthStore } from '@/store/useAuthStore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function TeacherDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = React.useState<number | null>(null);

  // Fetch all assignments to count active ones
  const { data: assignments = [] } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => teacherService.getAssignments(),
  });

  // Fetch synced assignments results
  const { data: syncedAssignments = [], isLoading: isLoadingSynced } = useQuery({
    queryKey: ['teacher-synced-assignments'],
    queryFn: () => teacherService.getSyncedAssignments(),
  });

  const now = new Date();
  const activeCount = assignments.filter(a => {
    const start = new Date(a.start_time);
    const end = new Date(a.end_time);
    return now >= start && now <= end;
  }).length;

  return (
    <DashboardLayout navItems={teacherNavItems} title="Boshqaruv paneli">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Simple Welcome Section */}
        <section className="py-8 border-b border-slate-100">
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">
            Xush kelibsiz, {user?.full_name}!
          </h1>
          <p className="text-slate-500 font-medium">
            Tizimdagi faoliyatingiz va o'quvchilar natijalari haqida qisqacha ma'lumot.
          </p>
        </section>

        {/* Active Assignments Summary */}
        <section className="bg-indigo-50 rounded-3xl p-8 border border-indigo-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-50">
              <ClipboardList className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Faol topshiriqlar</h3>
              <p className="text-indigo-600 font-bold">
                Sizda hozirda {activeCount} ta aktiv topshiriq mavjud
              </p>
            </div>
          </div>
          <Button
            onClick={() => navigate('/teacher/assignments')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 h-14 rounded-2xl shadow-lg shadow-indigo-100"
          >
            Topshiriqlarni boshqarish
          </Button>
        </section>

        {/* Synced Assignments Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <History className="w-6 h-6 text-indigo-600" />
            <h3 className="text-xl font-bold text-slate-900">Moodle ga yuborilgan natijalar</h3>
          </div>

          {isLoadingSynced ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
          ) : syncedAssignments.length > 0 ? (
            <div className="grid gap-4">
              {syncedAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  {/* Assignment Header */}
                  <div
                    className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
                    onClick={() => setExpandedId(expandedId === assignment.id ? null : assignment.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 line-clamp-1">
                          {assignment.assignment_name ? assignment.assignment_name : assignment.test_title}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">
                          {assignment.group_name} • {assignment.assignment_name ? assignment.test_title : 'Nomsiz topshiriq'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-6 px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Jami</p>
                          <p className="text-lg font-black text-slate-700">{assignment.total_synced}</p>
                        </div>
                        <div className="w-px h-8 bg-slate-200" />
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">O'tgan</p>
                          <p className="text-lg font-black text-emerald-600">{assignment.passed_count}</p>
                        </div>
                        <div className="w-px h-8 bg-slate-200" />
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest">Yiqilgan</p>
                          <p className="text-lg font-black text-rose-600">{assignment.failed_count}</p>
                        </div>
                      </div>
                      <div className="text-slate-400">
                        {expandedId === assignment.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Content: Student List */}
                  {expandedId === assignment.id && (
                    <div className="border-t border-slate-50 bg-slate-50/50 p-6 animate-in slide-in-from-top-2 duration-300">
                      <div className="space-y-3">
                        <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Users className="w-4 h-4" /> Talabalar natijalari
                        </h5>
                        <div className="grid gap-2">
                          {assignment.synced_attempts?.map((attempt: any, idx: number) => (
                            <div key={`${assignment.id}-${attempt.student_email || idx}`} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between group/row hover:border-indigo-200 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold uppercase">
                                  {attempt.student_name ? attempt.student_name.charAt(0) : '?'}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-700">{attempt.student_name || 'Noma\'lum o\'quvchi'}</p>
                                  <p className="text-[10px] text-slate-400">{attempt.student_email || 'Email yo\'q'}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-6">
                                <div className="text-right">
                                  <p className="text-xs text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {format(new Date(attempt.submitted_at), 'dd.MM HH:mm')}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3 min-w-[80px] justify-end">
                                  <span className={cn(
                                    "text-base font-black",
                                    attempt.is_passed ? "text-emerald-600" : "text-rose-600"
                                  )}>
                                    {attempt.score}%
                                  </span>
                                  {attempt.is_passed ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-rose-500" />
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-[2rem] py-16 px-6 text-center">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-100 shadow-sm">
                <CheckCircle2 className="w-10 h-10 text-slate-200" />
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2">Hozircha ma'lumot yo'q</h4>
              <p className="text-slate-400 font-medium max-w-xs mx-auto text-sm">
                Sinxronizatsiya qilingan topshiriqlar natijalari bu yerda statistik ko'rinishda paydo bo'ladi.
              </p>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

