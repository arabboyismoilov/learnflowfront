import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  LayoutDashboard,
  BookOpen,
  FileText,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock,
  User as UserIcon,
  AlertCircle,
  BarChart3,
  Download,
  Users,
  ClipboardList
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import MoodleSyncDialog from './components/MoodleSyncDialog';
import ExportCSVDialog from './components/ExportCSVDialog';
import { Progress } from '@/components/ui/progress';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function TestResults() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterMode, setFilterMode] = React.useState<'all' | 'best' | 'first' | 'last'>('all');
  const [isSyncDialogOpen, setIsSyncDialogOpen] = React.useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = React.useState(false);

  const numericAssignmentId = Number(assignmentId);

  // Fetch all assignments to find the passing score
  const { data: assignments = [] } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => teacherService.getAssignments(),
  });

  const currentAssignment = assignments.find(a => a.id === numericAssignmentId);
  const passingScore = currentAssignment?.passing_score || 60; // Fallback to 60 if not found

  // Fetch results
  const { data: results = [], isLoading } = useQuery({
    queryKey: ['assignment-results', numericAssignmentId, filterMode],
    queryFn: () => teacherService.getAssignmentResults(numericAssignmentId, filterMode),
    enabled: !!numericAssignmentId,
  });

  // Fetch sync status
  const { data: syncStatus, isLoading: isLoadingSyncStatus } = useQuery({
    queryKey: ['assignment-sync-status', numericAssignmentId],
    queryFn: () => teacherService.getAssignmentSyncStatus(numericAssignmentId),
    enabled: !!numericAssignmentId,
  });

  const filteredResults = results.filter((result: any) =>
    result.student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('uz-UZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <DashboardLayout navItems={teacherNavItems} title="Test natijalari">
      <div className="flex flex-col gap-6">
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Link to="/teacher/assignments">
            <Button variant="ghost" className="rounded-xl flex items-center gap-2 text-slate-500 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4" /> Topshiriqlar ro'yxatiga qaytish
            </Button>
          </Link>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsSyncDialogOpen(true)}
              disabled={results.length === 0 || currentAssignment?.is_synced}
              className={cn(
                "rounded-xl flex items-center gap-2 px-5 font-bold shadow-lg transition-all",
                currentAssignment?.is_synced 
                  ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-100 cursor-default" 
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100"
              )}
            >
              {currentAssignment?.is_synced ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Sinxronlangan
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" /> Moodle ga sinxronizatsiya
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setIsExportDialogOpen(true)}
              className="rounded-xl border-slate-200 flex items-center gap-2 font-bold hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all"
            >
              <Download className="w-4 h-4" /> CSV ga yuklash
            </Button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">Topshirgan talabalar</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-slate-900">{results.length} ta</div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">O'rtacha natija</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-indigo-600">
                {results.length > 0
                  ? (results.reduce((acc: number, r: any) => acc + r.total_score, 0) / results.length).toFixed(1)
                  : 0}%
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">Muvaffaqiyatli ({passingScore}%)</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-emerald-600">
                {results.filter((r: any) => r.total_score >= passingScore).length} ta
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sync Progress Card */}
        {syncStatus && (
          <Card className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex flex-col">
                  <h4 className="text-sm font-bold text-slate-900">Moodle Sinxronizatsiya Holati</h4>
                  <p className="text-xs text-slate-500 font-medium">Jami {syncStatus.total_students} talabadan {syncStatus.synced_count} tasi sinxronizatsiya qilingan</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-indigo-600">
                    {syncStatus.total_students > 0 ? Math.round((syncStatus.synced_count / syncStatus.total_students) * 100) : 0}%
                  </span>
                </div>
              </div>
              <Progress 
                value={syncStatus.total_students > 0 ? (syncStatus.synced_count / syncStatus.total_students) * 100 : 0} 
                className="h-2 bg-slate-100"
              />
              {syncStatus.failed_count > 0 && (
                <div className="mt-3 flex items-center gap-2 text-rose-600 text-xs font-bold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {syncStatus.failed_count} ta talabada xatolik yuz bergan
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Results Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Talabalarni qidirish..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-500 whitespace-nowrap">Filtr:</span>
              <Select value={filterMode} onValueChange={(val: any) => setFilterMode(val)}>
                <SelectTrigger className="w-48 rounded-xl border-slate-200 bg-slate-50/50 font-medium">
                  <SelectValue placeholder="Filtr turi" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200">
                  <SelectItem value="all">Barcha urinishlar</SelectItem>
                  <SelectItem value="best">Eng yaxshi natija</SelectItem>
                  <SelectItem value="first">Birinchi urinish</SelectItem>
                  <SelectItem value="last">Oxirgi urinish</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4">Talaba</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Natija</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Natija holati</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Moodle</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Vaqt</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4 text-right">Holat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={5} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                    </TableRow>
                  ))
                ) : filteredResults.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <BarChart3 className="w-12 h-12 text-slate-200" />
                        <p className="text-slate-400 font-medium italic">Natijalar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredResults.map((result: any) => (
                    <TableRow key={result.id} className="hover:bg-slate-50/50 transition-colors group">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold shrink-0">
                            {result.student.full_name.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 leading-tight">{result.student.full_name}</span>
                            <span className="text-xs text-slate-400 font-medium">{result.student.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "text-sm font-bold",
                              result.total_score >= passingScore ? "text-emerald-600" : "text-rose-600"
                            )}>
                              {result.total_score}%
                            </span>
                            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  "h-full transition-all duration-500",
                                  result.total_score >= passingScore ? "bg-emerald-500" : "bg-rose-500"
                                )}
                                style={{ width: `${result.total_score}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-xs font-bold",
                          result.total_score >= passingScore 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                            : "bg-rose-50 text-rose-700 border border-rose-100"
                        )}>
                          {result.total_score >= passingScore ? "O'tdi" : "O'tmadi"}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        {result.is_synced ? (
                          <div className="flex items-center gap-1.5 text-indigo-600 font-bold text-xs bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100 w-fit">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Sinxronlangan
                          </div>
                        ) : (
                          <span className="text-slate-300 text-[10px] font-bold uppercase tracking-wider">Sinxronlanmagan</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1 text-xs font-medium">
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <Clock className="w-3 h-3" /> {formatDate(result.started_at)}
                          </div>
                          {result.submitted_at && (
                            <div className="flex items-center gap-1.5 text-slate-400">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {formatDate(result.submitted_at)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-right">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                          result.status === 'SUBMITTED' || result.status === 'AUTO_SUBMITTED'
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        )}>
                          {result.status === 'SUBMITTED' || result.status === 'AUTO_SUBMITTED' ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Yakunlangan
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" /> Jarayonda
                            </>
                          )}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <MoodleSyncDialog
        isOpen={isSyncDialogOpen}
        onClose={() => {
          setIsSyncDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: ['assignment-sync-status', numericAssignmentId] });
          queryClient.invalidateQueries({ queryKey: ['assignment-results', numericAssignmentId] });
        }}
        assignment={currentAssignment ? {
          id: currentAssignment.id,
          test_title: currentAssignment.test_title,
          group_name: currentAssignment.group_name,
          moodle_assignment_id: currentAssignment.moodle_assignment_id
        } : undefined}
      />
      <ExportCSVDialog
        isOpen={isExportDialogOpen}
        onClose={() => setIsExportDialogOpen(false)}
        assignmentId={numericAssignmentId}
        testTitle={currentAssignment?.test_title}
      />
    </DashboardLayout>
  );
}
