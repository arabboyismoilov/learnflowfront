import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, FileText, AlertCircle, RefreshCw } from 'lucide-react';
import { teacherService } from '@/api/teacher';

interface ExportCSVDialogProps {
  isOpen: boolean;
  onClose: () => void;
  assignmentId: number;
  testTitle?: string;
}

export default function ExportCSVDialog({ isOpen, onClose, assignmentId, testTitle }: ExportCSVDialogProps) {
  const [filterMode, setFilterMode] = React.useState<'all' | 'best' | 'first' | 'last'>('all');

  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleExport = async () => {
    try {
      setIsDownloading(true);
      const blob = await teacherService.getExportResultsBlob(assignmentId, filterMode);
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Try to suggest a filename if possible, otherwise use a default
      const filename = `results_${testTitle?.replace(/\s+/g, '_') || 'export'}_${filterMode}.csv`;
      link.setAttribute('download', filename);
      
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      onClose();
    } catch (error: any) {
      console.error('Export failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[450px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-8 bg-emerald-600 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Download className="w-24 h-24 rotate-12" />
          </div>
          <DialogTitle className="text-2xl font-black tracking-tight mb-2 flex items-center gap-3">
            <Download className="w-6 h-6" />
            CSV ga eksport
          </DialogTitle>
          <DialogDescription className="text-emerald-100 font-medium">
            Natijalarni CSV formatida yuklab olish
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 space-y-6">
          {testTitle && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                <FileText className="w-4 h-4" />
                {testTitle}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
              Eksport strategiyasi
            </label>
            <Select
              value={filterMode}
              onValueChange={(val: any) => setFilterMode(val)}
            >
              <SelectTrigger className="h-14 rounded-2xl border-slate-200 bg-slate-50/50 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-bold text-slate-700">
                <SelectValue placeholder="Strategiyani tanlang" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200 shadow-xl p-2">
                <SelectItem value="all" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Barcha urinishlar</span>
                    <span className="text-[10px] text-slate-400">Har bir talabaning barcha topshirgan natijalari</span>
                  </div>
                </SelectItem>
                <SelectItem value="best" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Eng yaxshi natija</span>
                    <span className="text-[10px] text-slate-400">Faqat eng yuqori balli urinish</span>
                  </div>
                </SelectItem>
                <SelectItem value="first" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Birinchi urinish</span>
                    <span className="text-[10px] text-slate-400">Har bir talabaning birinchi urinishi</span>
                  </div>
                </SelectItem>
                <SelectItem value="last" className="rounded-xl py-3">
                  <div className="flex flex-col">
                    <span className="font-bold">Oxirgi urinish</span>
                    <span className="text-[10px] text-slate-400">Har bir talabaning so'nggi urinishi</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              CSV fayli Excel va boshqa jadval dasturlarida ochilishi mumkin. 
              Fayl nomi topshiriq va strategiyaga mos ravishda avtomatik belgilanadi.
            </p>
          </div>
        </div>

        <DialogFooter className="p-8 bg-slate-50 flex flex-col sm:flex-row gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="flex-1 h-12 rounded-2xl font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleExport}
            disabled={isDownloading}
            className="flex-1 h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-100 flex items-center gap-2"
          >
            {isDownloading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Yuklanmoqda...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" /> Yuklab olish
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
