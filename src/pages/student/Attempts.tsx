import React, { useEffect, useState } from 'react';
import { studentApi, type AttemptResponse, type TestAssignmentResponse } from '@/api/student';
import { History, Search, Loader2, Play, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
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

export default function Attempts() {
  const [attempts, setAttempts] = useState<AttemptResponse[]>([]);
  const [assignments, setAssignments] = useState<Record<number, TestAssignmentResponse>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [attemptsData, assignmentsData] = await Promise.all([
        studentApi.getAttempts(),
        studentApi.getAssignments()
      ]);
      
      const assignmentMap = assignmentsData.reduce((acc, curr) => {
        acc[curr.id] = curr;
        return acc;
      }, {} as Record<number, TestAssignmentResponse>);
      
      setAssignments(assignmentMap);
      setAttempts(attemptsData);
    } catch (error) {
      toast.error('Urinishlarni yuklashda xatolik yuz berdi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAttempts = attempts.filter(attempt => {
    const assignment = assignments[attempt.assignment_id];
    const title = assignment?.test_title || '';
    const name = assignment?.name || '';
    return title.toLowerCase().includes(searchTerm.toLowerCase()) || 
           name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 animate-pulse">Jarayonda</Badge>;
      case 'SUBMITTED':
        return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Topshirilgan</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const parseServerDate = (dateStr: string) => {
    const str = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z';
    return new Date(str);
  };

  return (
    <DashboardLayout navItems={studentNavItems} title="Urinishlarim">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Mening urinishlarim</h2>
            <p className="text-slate-500 mt-1 font-medium">Siz bajargan yoki bajarayotgan barcha testlar</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Test nomi bo'yicha izlash..."
              className="pl-10 bg-white border-slate-200 rounded-xl focus-visible:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-600" />
              <p className="font-medium">Urinishlar yuklanmoqda...</p>
            </div>
          ) : filteredAttempts.length > 0 ? (
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4 pl-6">Test nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Topshiriq nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Boshlangan vaqt</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-center">O'tish bali</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-center">To'plangan ball</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-center">Natija</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-center">Moodle</TableHead>
                  <TableHead className="text-right py-4 pr-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttempts.map((attempt) => {
                  const assignment = assignments[attempt.assignment_id];
                  const passingScore = assignment?.passing_score || 60;
                  const isPassed = attempt.total_score >= passingScore;

                  return (
                    <TableRow key={attempt.id} className="hover:bg-slate-50/50 transition-colors group">
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold border border-indigo-100">
                            <History className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 leading-tight">{assignment?.test_title || 'Noma\'lum test'}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{assignment?.group_name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {assignment?.name ? (
                          <span className="font-bold text-slate-700">{assignment.name}</span>
                        ) : (
                          <span className="text-slate-300 italic text-sm">Nomsiz</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <p className="text-xs text-slate-600 font-bold">
                          {format(parseServerDate(attempt.started_at), 'dd.MM.yyyy HH:mm')}
                        </p>
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        <span className="text-sm font-bold text-slate-400">{passingScore}%</span>
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        {attempt.status === 'SUBMITTED' ? (
                          <span className={cn(
                            "text-lg font-black",
                            isPassed ? "text-emerald-600" : "text-rose-600"
                          )}>
                            {attempt.total_score}%
                          </span>
                        ) : (
                          <span className="text-slate-300">--</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        {attempt.status === 'SUBMITTED' ? (
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "font-bold",
                              isPassed 
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            )}
                          >
                            {isPassed ? 'O\'tdi' : 'O\'tmadi'}
                          </Badge>
                        ) : (
                          getStatusBadge(attempt.status)
                        )}
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        {attempt.is_synced ? (
                          <div className="flex items-center justify-center">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100" title="Moodle ga yuborilgan">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-200">--</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        {attempt.status === 'IN_PROGRESS' && (
                          <Button 
                            onClick={() => navigate(`/student/assignments/${attempt.assignment_id}/take`)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-2 rounded-xl px-4"
                          >
                            Davom ettirish <Play className="w-4 h-4 fill-current" />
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
                <History className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Urinishlar topilmadi</h3>
              <p className="text-slate-400 font-medium max-w-sm mx-auto">
                Siz hali hech qanday test topshirishni boshlamagansiz.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
