import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// options: [[value, label]]
export default function BrandSelect({ value, onChange, options, label, className = 'w-full' }) {
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger aria-label={label} className={`h-11 rounded-full border-border bg-background px-5 text-xs uppercase tracking-[0.15em] ${className}`}><SelectValue /></SelectTrigger>
    <SelectContent className="rounded-xl border-border bg-card">
      {options.map(([v, l]) => <SelectItem key={v} value={v} className="min-h-11 text-xs uppercase tracking-[0.15em]">{l}</SelectItem>)}
    </SelectContent>
  </Select>;
}