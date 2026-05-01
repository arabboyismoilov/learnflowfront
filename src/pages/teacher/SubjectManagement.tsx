import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  BookOpen,
  Search,
  ExternalLink,
  LayoutDashboard,
  FileText,
  ClipboardList,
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
import { Input } from '@/components/ui/input';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function SubjectManagement() {
  const [searchTerm, setSearchTerm] = React.useState('');

  // Fetch subjects
  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => teacherService.getSubjects(),
  });

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout navItems={teacherNavItems} title="Fanlar ro'yxati">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Fanlarni qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-slate-500 py-4 pl-6">Fan nomi</TableHead>
                <TableHead className="font-bold text-slate-500 py-4 pr-6">Moodle ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={3} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                  </TableRow>
                ))
              ) : filteredSubjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="py-20 text-center">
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
                    <TableCell className="py-4 pr-6">
                      {subject.moodle_course_id ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
                          <ExternalLink className="w-3 h-3" /> ID: {subject.moodle_course_id}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-xs">-</span>
                      )}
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
    </DashboardLayout>
  );
}
