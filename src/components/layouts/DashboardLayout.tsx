import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  FileText, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  User as UserIcon,
  Layers,
  ClipboardList,
  Bell,
  Trash2,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { adminService } from '@/api/admin';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  navItems: NavItem[];
  title: string;
}

export default function DashboardLayout({ children, navItems, title }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [isClearing, setIsClearing] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleClearDatabase = async () => {
    if (!window.confirm('DIQQAT! Tizimdagi barcha ma\'lumotlarni (talabalar, o\'qituvchilar, testlar, natijalar) o\'chirib tashlamoqchimisiz?')) return;
    if (!window.confirm('Haqiqatdan ham o\'chirmoqchimisiz? Bu amalni ortga qaytarib bo\'lmaydi!')) return;

    setIsClearing(true);
    try {
      await adminService.clearDatabase();
      toast.success('Ma\'lumotlar muvaffaqiyatli tozalandi');
      // Force reload to update all counts/states
      window.location.reload();
    } catch (error: any) {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Tozalashda xatolik yuz berdi' });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50/50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
          !isSidebarOpen && "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between border-b border-slate-50">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg text-white shadow-md shadow-indigo-100">L</div>
              <span className="text-xl font-bold tracking-tight text-slate-900">LearnFlow</span>
            </Link>
            <Button variant="ghost" size="icon" className="lg:hidden text-slate-500" onClick={() => setIsSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1.5 py-6">
            {navItems.map((item) => {
              const isActive = location.pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                    isActive 
                      ? "bg-indigo-50 text-indigo-700 font-semibold shadow-sm shadow-indigo-50/50" 
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600")} />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="px-4 pb-2">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition-all duration-200 group"
            >
              <LogOut className="w-5 h-5 transition-colors text-red-400 group-hover:text-red-600" />
              <span className="text-sm font-medium">Tizimdan chiqish</span>
            </button>
          </div>


          {/* User Profile */}
          <div className="p-4 border-t border-slate-100">
            <div className="flex items-center gap-3 w-full p-2.5 rounded-xl bg-slate-50/50">
              <Avatar className="w-9 h-9 border border-slate-200 shadow-sm">
                <AvatarFallback className="bg-indigo-600 text-white text-xs font-bold">
                  {user?.full_name?.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left overflow-hidden">
                <p className="text-sm font-semibold text-slate-900 truncate">{user?.full_name}</p>
                <p className="text-xs font-medium text-slate-500 truncate capitalize">{user?.role?.toLowerCase()}</p>
              </div>
            </div>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 lg:px-10 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden text-slate-500" 
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </Button>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h2>
          </div>
          
          <div className="flex items-center gap-3">
             {user?.role === 'ADMIN' ? (
               <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleClearDatabase}
                disabled={isClearing}
                className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-red-100 rounded-xl font-bold flex items-center gap-2"
               >
                 {isClearing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                 Ma'lumotlarni tozalash
               </Button>
             ) : (
               <Button variant="ghost" size="icon" className="text-slate-500 relative rounded-full">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
               </Button>
             )}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50/50">
          <div className="p-6 lg:p-10 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
