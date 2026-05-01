import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { studentNavItems } from './navItems';
import { FileText, History, Clock, Calendar, Play, Loader2, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { studentApi, type TestAssignmentResponse } from '@/api/student';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

import { useAuthStore } from '@/store/useAuthStore';
import { Sparkles, GraduationCap } from 'lucide-react';

export default function StudentPortal() {
  const { user } = useAuthStore();
  const [activeCount, setActiveCount] = useState(0);
  const [syncedResults, setSyncedResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [assignmentsData, syncedData] = await Promise.all([
        studentApi.getAssignments(),
        studentApi.getSyncedAssignments()
      ]);
      
      const now = new Date();
      const active = assignmentsData.filter(a => {
        const start = new Date(a.start_time);
        const end = new Date(a.end_time);
        return now >= start && now <= end;
      });
      
      setActiveCount(active.length);
      setSyncedResults(syncedData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout navItems={studentNavItems} title="Bosh sahifa">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Simple Welcome Section */}
        <section className="py-8 border-b border-slate-100">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Xush kelibsiz, {user?.full_name}!
          </h1>
          <p className="text-slate-500 font-medium">
            Tizimdagi faoliyatingiz va natijalaringiz haqida qisqacha ma'lumot.
          </p>
        </section>

        {/* Active Assignments Summary */}
        <section className="bg-indigo-50 rounded-3xl p-8 border border-indigo-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-50">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Faol topshiriqlar</h3>
              <p className="text-indigo-600 font-bold">
                Sizda hozirda {activeCount} ta aktiv topshiriq mavjud
              </p>
            </div>
          </div>
          <Button 
            onClick={() => navigate('/student/assignments')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 h-14 rounded-2xl shadow-lg shadow-indigo-100"
          >
            Topshiriqlarni ko'rish
          </Button>
        </section>

        {/* Synced Results Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <History className="w-6 h-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">Moodle ga yuborilgan natijalar</h3>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
          ) : syncedResults.length > 0 ? (
            <div className="grid gap-4">
              {syncedResults.map((item) => (
                <div key={item.assignment_id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 line-clamp-1">
                        {item.assignment_name || item.test_title}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400 font-medium mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {format(new Date(item.synced_attempt.submitted_at), 'dd.MM.yyyy')}
                        </span>
                        <span>•</span>
                        <span>ID: {item.assignment_id}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-8 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="text-center">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ball</p>
                      <p className="text-lg font-black text-emerald-600">{item.synced_attempt.total_score}%</p>
                    </div>
                    <div className="w-px h-8 bg-slate-200" />
                    <div className="text-center">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</p>
                      <p className="text-[10px] font-black text-indigo-600 uppercase mt-1 px-2 py-0.5 bg-indigo-50 rounded-md">Sinxronlangan</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl py-12 px-6 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-sm">
                <CheckCircle2 className="w-8 h-8 text-slate-200" />
              </div>
              <p className="text-slate-400 font-medium max-w-xs mx-auto">
                Hozircha Moodle ga yuborilgan natijalar mavjud emas.
              </p>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
