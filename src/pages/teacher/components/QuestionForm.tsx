import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus,
  Trash2,
  Check,
  Circle,
  HelpCircle
} from 'lucide-react';
import type { Question } from '@/types';
import { cn } from '@/lib/utils';

const optionSchema = z.object({
  option_text: z.string().min(1, { message: "Variant matnini kiriting" }),
  is_correct: z.boolean(),
});

const questionSchema = z.object({
  question_text: z.string().min(5, { message: "Savol matni kamida 5 ta belgidan iborat bo'lishi kerak" }),
  options: z.array(optionSchema).min(2, { message: "Kamida 2 ta variant bo'lishi kerak" }),
  score: z.string().min(1, { message: "Ballni kiriting" }),
  order_number: z.string().optional(),
});

interface QuestionFormProps {
  initialData?: Partial<Question>;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function QuestionForm({ initialData, onSubmit, isLoading }: QuestionFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      question_text: initialData?.question_text || '',
      options: initialData?.options?.map(o => ({ 
        option_text: o.option_text, 
        is_correct: o.is_correct 
      })) || [
        { option_text: '', is_correct: true },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
      ],
      score: initialData?.score?.toString() || '1',
      order_number: initialData?.order_number?.toString() || '0',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "options",
  });

  const options = watch("options");

  const handleSetCorrect = (index: number) => {
    options.forEach((_, i) => {
      setValue(`options.${i}.is_correct`, i === index);
    });
  };

  const handleFormSubmit = (data: any) => {
    // Ensure at least one option is correct
    const hasCorrect = data.options.some((o: any) => o.is_correct);
    if (!hasCorrect && data.options.length > 0) {
      data.options[0].is_correct = true;
    }

    const formattedData = {
      question_text: data.question_text,
      score: Number(data.score),
      order_number: Number(data.order_number || 0),
      options: data.options,
    };
    onSubmit(formattedData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 py-4">
      <div className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="question_text" className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-indigo-500" /> Savol matni
          </Label>
          <Textarea 
            id="question_text" 
            {...register('question_text')} 
            placeholder="Savol mazmunini kiriting..." 
            className="rounded-xl border-slate-200 min-h-[100px] focus:ring-indigo-500 transition-all" 
          />
          {errors.question_text && <p className="text-xs text-red-500 font-medium">{errors.question_text.message as string}</p>}
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-bold text-slate-700">Javob variantlari</Label>
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => append({ option_text: '', is_correct: false })}
              className="rounded-lg border-slate-200 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 gap-1.5 font-bold h-8"
            >
              <Plus className="w-3.5 h-3.5" /> Variant qo'shish
            </Button>
          </div>

          <div className="grid gap-3">
            {fields.map((field, index) => (
              <div key={field.id} className="group relative flex items-start gap-3">
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleSetCorrect(index)}
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center border transition-all",
                      options[index]?.is_correct 
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100" 
                        : "bg-white border-slate-200 text-slate-300 hover:border-indigo-300"
                    )}
                  >
                    {options[index]?.is_correct ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Circle className="w-3 h-3" />}
                  </button>
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Input 
                      {...register(`options.${index}.option_text` as const)} 
                      placeholder={`${String.fromCharCode(65 + index)} variant...`}
                      className={cn(
                        "rounded-xl border-slate-200 transition-all",
                        options[index]?.is_correct && "border-indigo-300 bg-indigo-50/30 ring-1 ring-indigo-100"
                      )}
                    />
                    {fields.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  {errors.options?.[index]?.option_text && (
                    <p className="text-[10px] text-red-500 font-medium ml-1">
                      {errors.options[index]?.option_text?.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          {errors.options?.root && <p className="text-xs text-red-500 font-medium">{errors.options.root.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="score" className="text-sm font-bold text-slate-700">Ball</Label>
            <Input id="score" type="number" {...register('score')} className="rounded-xl border-slate-200 focus:ring-indigo-500" />
            {errors.score && <p className="text-xs text-red-500 font-medium">{errors.score.message as string}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="order_number" className="text-sm font-bold text-slate-700">Tartib raqami</Label>
            <Input id="order_number" type="number" {...register('order_number')} className="rounded-xl border-slate-200 focus:ring-indigo-500" />
          </div>
        </div>
      </div>
      
      <div className="flex justify-end pt-4 border-t border-slate-100">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-10 font-bold shadow-lg shadow-indigo-100 h-11 transition-all active:scale-[0.98]"
        >
          {isLoading ? 'Saqlanmoqda...' : (initialData?.id ? 'Yangilash' : 'Saqlash')}
        </Button>
      </div>
    </form>
  );
}
