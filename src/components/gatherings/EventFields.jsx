import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
export default function EventFields({ form, setForm }) {
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  return <div className="space-y-5">
    <label className="form-label">Gathering name<Input required maxLength={120} value={form.title} onChange={change('title')} placeholder="A little coffee, a little worship" /></label>
    <label className="form-label">What can people expect?<Textarea required maxLength={5000} rows={5} value={form.description} onChange={change('description')} placeholder="Share the heart behind your gathering, what’s planned, and anything guests should bring." /></label>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">Host or community name<Input required maxLength={100} value={form.host_name} onChange={change('host_name')} /></label><label className="form-label">City<Input required maxLength={100} value={form.city} onChange={change('city')} placeholder="City, State" /></label></div>
    <label className="form-label">Venue & full address<Input required maxLength={180} value={form.venue} onChange={change('venue')} placeholder="Coffeehouse name, street address" /></label>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">Starts<Input required type="datetime-local" value={form.start} onChange={change('start')} /></label><label className="form-label">Ends<Input required type="datetime-local" value={form.end} onChange={change('end')} /></label></div>
    <p className="text-sm text-muted-foreground">Enter times in your device’s timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}. Guests will see the gathering’s timezone.</p>
  </div>;
}