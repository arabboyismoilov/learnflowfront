import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/api/admin';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { 
  Users, 
  UserPlus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2,
  Filter,
  X,
  BookOpen,
  UserCheck
} from 'lucide-react';
import {
  Select as FilterSelect,
  SelectContent as FilterSelectContent,
  SelectItem as FilterSelectItem,
  SelectTrigger as FilterSelectTrigger,
  SelectValue as FilterSelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import UserForm from './components/UserForm';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard } from 'lucide-react';
import type { User, UserRole } from '@/types';

const adminNavItems = [
  { label: 'Foydalanuvchilar', href: '/admin/users', icon: Users },
  { label: 'Guruhlar', href: '/admin/groups', icon: UserCheck },
  { label: 'Fanlar', href: '/admin/subjects', icon: BookOpen },
];


export default function UserManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState<UserRole | 'ALL'>('ALL');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<User | null>(null);

  // Fetch users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', roleFilter],
    queryFn: () => adminService.getUsers(roleFilter === 'ALL' ? undefined : roleFilter),
  });

  // Create user mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => adminService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsCreateOpen(false);
      toast.success('Foydalanuvchi muvaffaqiyatli yaratildi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yaratishda xatolik yuz berdi' });
    }
  });

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setEditingUser(null);
      toast.success('Foydalanuvchi ma\'lumotlari yangilandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'Yangilashda xatolik yuz berdi' });
    }
  });

  // Delete user mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Foydalanuvchi o\'chirib tashlandi');
    },
    onError: (error: any) => {
      toast.error('Xatolik', { description: error.response?.data?.detail || 'O\'chirishda xatolik yuz berdi' });
    }
  });

  const filteredUsers = users.filter(user => 
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return <Badge className="bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200">Admin</Badge>;
      case 'TEACHER': return <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200">O'qituvchi</Badge>;
      case 'STUDENT': return <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200">Talaba</Badge>;
    }
  };

  return (
    <DashboardLayout navItems={adminNavItems} title="Foydalanuvchilar boshqaruvi">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Header / Actions */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Foydalanuvchilarni qidirish..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <FilterSelect 
                value={roleFilter} 
                onValueChange={(val) => setRoleFilter(val as UserRole | 'ALL')}
              >
                <FilterSelectTrigger className="w-[140px] rounded-xl border-slate-200 bg-white">
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <FilterSelectValue placeholder="Rol" />
                  </div>
                </FilterSelectTrigger>
                <FilterSelectContent className="rounded-xl border-slate-200">
                  <FilterSelectItem value="ALL">Barcha rollar</FilterSelectItem>
                  <FilterSelectItem value="ADMIN">Adminlar</FilterSelectItem>
                  <FilterSelectItem value="TEACHER">O'qituvchilar</FilterSelectItem>
                  <FilterSelectItem value="STUDENT">Talabalar</FilterSelectItem>
                </FilterSelectContent>
              </FilterSelect>
              
              {roleFilter !== 'ALL' && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setRoleFilter('ALL')}
                  className="h-9 w-9 rounded-full text-slate-400 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger
                render={
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 px-5">
                    <UserPlus className="w-4 h-4" /> Qo'shish
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md rounded-2xl">
                <DialogHeader>
                  <DialogTitle>Yangi foydalanuvchi qo'shish</DialogTitle>
                  <DialogDescription>
                    Tizimga yangi foydalanuvchi ma'lumotlarini kiriting.
                  </DialogDescription>
                </DialogHeader>
                <UserForm 
                  onSubmit={(data) => createMutation.mutate(data)} 
                  isLoading={createMutation.isPending} 
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-slate-500 py-4">F.I.SH</TableHead>
                <TableHead className="font-bold text-slate-500 py-4">Email</TableHead>
                <TableHead className="font-bold text-slate-500 py-4">Rol</TableHead>
                <TableHead className="text-right py-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4} className="py-8 text-center">
                      <div className="flex items-center justify-center gap-2 text-slate-400">
                        <div className="w-2 h-2 rounded-full bg-slate-200 animate-bounce"></div>
                        <div className="w-2 h-2 rounded-full bg-slate-200 animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 rounded-full bg-slate-200 animate-bounce [animation-delay:-0.3s]"></div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-slate-400 italic font-medium">
                    Foydalanuvchilar topilmadi
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <TableCell className="font-bold text-slate-900 py-4">{user.full_name}</TableCell>
                    <TableCell className="text-slate-500 py-4">{user.email}</TableCell>
                    <TableCell className="py-4">{getRoleBadge(user.role)}</TableCell>
                    <TableCell className="text-right py-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-full">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" className="w-40 rounded-xl p-1.5 shadow-xl border-slate-200">
                          <DropdownMenuItem 
                            onClick={() => setEditingUser(user)}
                            className="flex items-center gap-2 rounded-lg cursor-pointer py-2.5"
                          >
                            <Edit2 className="w-4 h-4 text-slate-400" /> Tahrirlash
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => {
                              if (confirm('Ushbu foydalanuvchini o\'chirmoqchimisiz?')) {
                                deleteMutation.mutate(user.id);
                              }
                            }}
                            className="flex items-center gap-2 text-red-600 focus:text-red-600 focus:bg-red-50 rounded-lg cursor-pointer py-2.5"
                          >
                            <Trash2 className="w-4 h-4" /> O'chirish
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Footer Info */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-400">
            Jami: {filteredUsers.length} ta foydalanuvchi
          </p>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Foydalanuvchi ma'lumotlarini tahrirlash</DialogTitle>
            <DialogDescription>
              Kerakli o'zgarishlarni kiriting va saqlash tugmasini bosing.
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <UserForm 
              initialData={editingUser} 
              onSubmit={(data) => updateMutation.mutate({ id: editingUser.id, data })}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
