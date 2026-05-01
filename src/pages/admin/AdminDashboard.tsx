import React from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Users, Layers, LayoutDashboard, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const adminNavItems = [
  { label: 'Foydalanuvchilar', href: '/admin/users', icon: Users },
  { label: 'Guruhlar', href: '/admin/groups', icon: Layers },
  { label: 'Fanlar', href: '/admin/subjects', icon: BookOpen },
];

export default function AdminDashboard() {
  return (
    <DashboardLayout navItems={adminNavItems} title="Boshqaruv paneli">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Jami foydalanuvchilar</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">124</div>
            <p className="text-xs font-medium text-emerald-600 mt-2 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-emerald-600"></span>
              +4 ta yangi talaba
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Akademik guruhlar</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Layers className="w-4 h-4 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">12</div>
            <p className="text-xs font-medium text-slate-500 mt-2">Hamma guruhlar faol</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10">
        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-slate-50">
            <CardTitle className="text-lg font-bold">Oxirgi harakatlar</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <LayoutDashboard className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-400 font-medium">Hozircha tizimda hech qanday harakat qayd etilmagan</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
