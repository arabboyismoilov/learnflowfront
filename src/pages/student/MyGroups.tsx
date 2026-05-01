import React, { useEffect, useState } from 'react';
import { studentApi, type Group } from '@/api/student';
import { Users, BookOpen, Search, Loader2, ChevronRight } from 'lucide-react';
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

export default function MyGroups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const data = await studentApi.getMyGroups();
      setGroups(data);
    } catch (error) {
      toast.error('Guruhlarni yuklashda xatolik yuz berdi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout navItems={studentNavItems} title="Guruhlarim">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Mening guruhlarim</h2>
            <p className="text-slate-500 mt-1 font-medium">Siz a'zo bo'lgan barcha guruhlar ro'yxati</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Guruhlarni izlash..."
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
              <p className="font-medium">Guruhlar yuklanmoqda...</p>
            </div>
          ) : filteredGroups.length > 0 ? (
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="font-bold text-slate-500 py-4 pl-6">Guruh nomi</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Tavsif</TableHead>
                  <TableHead className="font-bold text-slate-500 py-4">Talabalar soni</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGroups.map((group) => (
                  <TableRow key={group.id} className="hover:bg-slate-50/50 transition-colors group">
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold border border-indigo-100">
                          {group.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{group.name}</p>
                          <p className="text-xs text-slate-400 font-medium">ID: {group.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 max-w-xs">
                      <p className="text-slate-500 font-medium truncate">
                        {group.description || "Tavsif mavjud emas"}
                      </p>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 gap-1.5 py-1 px-3 rounded-lg">
                        <Users className="w-3.5 h-3.5" />
                        {group.student_count} talaba
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-dashed border-slate-200">
                <Users className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Hech qanday guruh topilmadi</h3>
              <p className="text-slate-400 font-medium max-w-sm mx-auto">
                Siz hali hech qanday guruhga a'zo emassiz yoki qidiruv natijasida hech narsa topilmadi.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
