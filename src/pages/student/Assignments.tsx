import { useEffect, useState } from 'react';
import { studentApi, type TestAssignmentResponse } from '@/api/student';
import { FileText, Search, Loader2, Play, Clock, Calendar, Target } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { studentNavItems } from './navItems';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Assignments() {
  const [assignments, setAssignments] = useState<TestAssignmentResponse[]>([]);
  const [remainingAttempts, setRemainingAttempts] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const data = await studentApi.getAssignments();
      setAssignments(data);

      // Fetch remaining attempts for each assignment
      const attemptsInfo: Record<number, any> = {};
      await Promise.all(data.map(async (a) => {
        try {
          const info = await studentApi.getRemainingAttempts(a.id);
          attemptsInfo[a.id] = info;
        } catch (e) {
          console.error(`Failed to fetch attempts for ${a.id}`, e);
        }
      }));
      setRemainingAttempts(attemptsInfo);
    } catch (error) {
      toast.error('Topshiriqlarni yuklashda xatolik yuz berdi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const uniqueGroups = Array.from(new Set(assignments.map(a => a.group_name)));

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.test_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.group_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (assignment.name && assignment.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesGroup = selectedGroup === 'all' || assignment.group_name === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  const getAssignmentState = (start: string, end: string) => {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (now < startDate) return 'FUTURE';
    if (now > endDate) return 'PAST';
    return 'ACTIVE';
  };

  const getStatusBadge = (start: string, end: string) => {
    const state = getAssignmentState(start, end);

    switch (state) {
      case 'FUTURE':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Kutilmoqda</Badge>;
      case 'PAST':
        return <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">Yakunlangan</Badge>;
      case 'ACTIVE':
        return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse">Faol</Badge>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout navItems={studentNavItems} title="Topshiriqlarim">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Mening topshiriqlarim</h2>
            <p className="text-slate-500 mt-1 font-medium">Sizga biriktirilgan barcha testlar ro'yxati</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Test nomini qidirish..."
                className="pl-10 bg-white border-slate-200 rounded-xl focus-visible:ring-indigo-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select value={selectedGroup} onValueChange={(val) => setSelectedGroup(val || 'all')}>
              <SelectTrigger className="w-full sm:w-48 bg-white border-slate-200 rounded-xl">
                <SelectValue placeholder="Guruhni tanlang" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200">
                <SelectItem value="all">Barcha guruhlar</SelectItem>
                {uniqueGroups.map(group => (
                  <SelectItem key={group} value={group}>{group}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-600" />
              <p className="font-medium">Topshiriqlar yuklanmoqda...</p>
            </div>
          ) : filteredAssignments.length > 0 ? (
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4 pl-6">Topshiriq nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Test nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Guruh</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Muddat</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Urinishlar</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Holat</TableHead>
                  <TableHead className="text-right py-4 pr-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssignments.map((assignment) => {
                  const state = getAssignmentState(assignment.start_time, assignment.end_time);
                  const attempts = remainingAttempts[assignment.id];
                  const hasAttempts = attempts ? attempts.remaining_attempts > 0 : true;

                  return (
                    <TableRow key={assignment.id} className="hover:bg-slate-50/50 transition-colors group">
                       <TableCell className="py-4 pl-6 max-w-[200px]">
                        {assignment.name ? (
                          <span className="font-bold text-slate-700 truncate block" title={assignment.name}>{assignment.name}</span>
                        ) : (
                          <span className="text-slate-300 italic text-sm">Nomsiz</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4 max-w-[250px]">
                        <div className="flex flex-col min-w-0">
                          <p className="font-bold text-slate-900 truncate" title={assignment.test_title}>{assignment.test_title}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {assignment.duration_minutes} daqiqa
                            </span>
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <FileText className="w-3 h-3" /> {assignment.question_count} ta savol
                            </span>
                            <span className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                              <Target className="w-3 h-3" /> {assignment.passing_score}% o'tish
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <p className="text-slate-600 font-semibold">{assignment.group_name}</p>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="text-xs text-slate-500 space-y-1">
                          <p className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(assignment.start_time), 'dd.MM.yyyy HH:mm')}</p>
                          <p className="flex items-center gap-1"><Clock className="w-3 h-3" /> {format(new Date(assignment.end_time), 'dd.MM.yyyy HH:mm')}</p>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {attempts ? (
                          <div className="flex flex-col gap-1">
                            <span className={cn(
                              "text-xs font-bold",
                              attempts.remaining_attempts > 0 ? "text-indigo-600" : "text-rose-600"
                            )}>
                              {attempts.used_attempts} / {attempts.max_attempts}
                            </span>
                            <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-500 transition-all"
                                style={{ width: `${(attempts.used_attempts / attempts.max_attempts) * 100}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-300 text-xs">--</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        {getStatusBadge(assignment.start_time, assignment.end_time)}
                      </TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        {state === 'ACTIVE' && hasAttempts ? (
                          <Button
                            onClick={() => navigate(`/student/assignments/${assignment.id}/take`)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-2 rounded-xl px-4"
                          >
                            Boshlash <Play className="w-4 h-4 fill-current" />
                          </Button>
                        ) : state === 'FUTURE' ? (
                          <Button disabled variant="outline" className="rounded-xl px-4 font-bold border-slate-200 text-slate-400">
                            Hali boshlanmagan
                          </Button>
                        ) : !hasAttempts ? (
                          <Button disabled variant="outline" className="rounded-xl px-4 font-bold border-rose-200 text-rose-400 bg-rose-50/30">
                            Urinishlar tugagan
                          </Button>
                        ) : (
                          <Button disabled variant="outline" className="rounded-xl px-4 font-bold border-slate-200 text-slate-400">
                            Muddati tugagan
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-dashed border-slate-200">
                <FileText className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Topshiriqlar topilmadi</h3>
              <p className="text-slate-400 font-medium max-w-sm mx-auto">
                Sizga hali hech qanday topshiriq biriktirilmagan.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
