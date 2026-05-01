import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { teacherService } from '@/api/teacher';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  Users,
  Search,
  LayoutDashboard,
  BookOpen,
  FileText,
  User as UserIcon,
  ClipboardList
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const teacherNavItems = [
  { label: 'Boshqaruv paneli', href: '/teacher', icon: LayoutDashboard },
  { label: 'Fanlar', href: '/teacher/subjects', icon: BookOpen },
  { label: 'Testlar', href: '/teacher/tests', icon: FileText },
  { label: 'Topshiriqlar', href: '/teacher/assignments', icon: ClipboardList },
  { label: 'Guruhlar', href: '/teacher/groups', icon: Users },
];

export default function GroupList() {
  const [searchTerm, setSearchTerm] = React.useState('');

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['teacher-groups'],
    queryFn: () => teacherService.getGroups(),
  });

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout navItems={teacherNavItems} title="Mening guruhlarim">
      <div className="flex flex-col gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Guruhlarni qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4 pl-6">Guruh nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Guruh ID</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Talabalar soni</TableHead>
                  <TableHead className="text-right py-4 pr-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4} className="py-8 text-center text-slate-400">Yuklanmoqda...</TableCell>
                    </TableRow>
                  ))
                ) : filteredGroups.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Users className="w-12 h-12 opacity-20" />
                        <p className="font-medium italic">Guruhlar topilmadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredGroups.map((group) => (
                    <TableRow key={group.id} className="hover:bg-slate-50/50 transition-colors group">
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <Users className="w-5 h-5" />
                          </div>
                          <span className="font-bold text-slate-900">{group.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                          ID: {group.id}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <UserIcon className="w-4 h-4 text-slate-400" />
                          <span className="font-bold">{group.student_count || 0} ta</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        {/* No actions here as they moved to Assignments page */}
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
