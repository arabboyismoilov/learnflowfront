import { LayoutDashboard, FileText, History, Users } from 'lucide-react';

export const studentNavItems = [
  { label: 'Bosh sahifa', href: '/student', icon: LayoutDashboard },
  { label: 'Guruhlarim', href: '/student/groups', icon: Users },
  { label: 'Topshiriqlarim', href: '/student/assignments', icon: FileText },
  { label: 'Urinishlarim', href: '/student/attempts', icon: History },
];
