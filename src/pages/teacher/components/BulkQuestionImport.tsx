import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, FileCode, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface BulkQuestionImportProps {
  onSubmit: (data: { questions: any[] }) => void;
  isLoading: boolean;
}

export default function BulkQuestionImport({ onSubmit, isLoading }: BulkQuestionImportProps) {
  const [jsonContent, setJsonContent] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const handleValidateAndSubmit = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      
      let questionsToSubmit = [];
      
      // If it's an object with "questions" key, extract it
      if (parsed.questions && Array.isArray(parsed.questions)) {
        questionsToSubmit = parsed.questions;
      } 
      // If it's directly an array
      else if (Array.isArray(parsed)) {
        questionsToSubmit = parsed;
      } else {
        throw new Error('JSON array yoki "questions" kaliti bo\'lgan obyekt bo\'lishi kerak');
      }

      // Basic validation of structure
      if (questionsToSubmit.length === 0) {
        throw new Error('Kamida bitta savol bo\'lishi kerak');
      }

      questionsToSubmit.forEach((q: any, idx: number) => {
        if (!q.question_text) throw new Error(`${idx + 1}-savol matni mavjud emas`);
        if (!q.options || !Array.isArray(q.options)) throw new Error(`${idx + 1}-savol variantlari mavjud emas`);
        if (q.options.length < 2) throw new Error(`${idx + 1}-savol variantlari kamida 2 ta bo'lishi kerak`);
        
        const hasCorrect = q.options.some((o: any) => o.is_correct);
        if (!hasCorrect) throw new Error(`${idx + 1}-savol to'g'ri javobi belgilanmagan`);
        
        // Ensure order_number is present as it's required by backend
        if (q.order_number === undefined) {
          q.order_number = idx + 1;
        }
      });

      setError(null);
      onSubmit({ questions: questionsToSubmit });
    } catch (e: any) {
      setError(e.message);
      toast.error('JSON formatda xatolik');
    }
  };

  const sampleJson = JSON.stringify({
    questions: [
      {
        question_text: "O'zbekiston poytaxti qaysi shahar?",
        score: 5,
        order_number: 1,
        options: [
          { option_text: "Toshkent", is_correct: true },
          { option_text: "Samarqand", is_correct: false }
        ]
      }
    ]
  }, null, 2);

  return (
    <div className="space-y-6 py-4">
      <div className="space-y-2">
        <Label htmlFor="json-paste" className="text-slate-700 font-bold flex items-center gap-2">
          <FileCode className="w-4 h-4 text-indigo-500" /> JSON tarkibini kiriting
        </Label>
        <Textarea
          id="json-paste"
          placeholder="JSON bu yerga joylang..."
          className="min-h-[300px] font-mono text-sm rounded-2xl border-slate-200 bg-slate-50 focus:bg-white transition-all"
          value={jsonContent}
          onChange={(e) => setJsonContent(e.target.value)}
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl">
        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2 flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5" /> JSON formati namunasi:
        </h4>
        <pre className="text-[10px] text-indigo-600 font-mono overflow-x-auto">
          {sampleJson}
        </pre>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button 
          onClick={handleValidateAndSubmit}
          disabled={isLoading || !jsonContent.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 h-12 font-bold shadow-lg shadow-indigo-100 transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileCode className="w-4 h-4" />
          )}
          Import qilish
        </Button>
      </div>
    </div>
  );
}
