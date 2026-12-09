import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, CalendarDays, Coffee, ArrowUpRight } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { covers, dateLabel, timeLabel } from '@/components/brand/brand';
import QueryState from '@/components/gatherings/QueryState';
import RSVPPanel from '@/components/gatherings/RSVPPanel';
import CheckoutPanel from '@/components/gatherings/CheckoutPanel';
import CheckInRoster from '@/components/gatherings/CheckInRoster';
import BroadcastComposer from '@/components/gatherings/BroadcastComposer';
import FollowHostButton from '@/components/gatherings/FollowHostButton';
import HostControls from '@/components/gatherings/HostControls';
import AttendeeList from '@/components/gatherings/AttendeeList';
import ReportIncident from '@/components/gatherings/ReportIncident';
import HostRating from '@/components/gatherings/HostRating';
import EventMediaDisplay from '@/components/gatherings/EventMediaDisplay';
import VendorSpotPanel from '@/components/gatherings/VendorSpotPanel';
export default function GatheringDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, locale } = useLanguage();
  const query = useQuery({ queryKey: ['gathering', id], queryFn: () => base44.entities.Gathering.get(id) });
  const event = query.data;
  const canManage = user && event && (event.created_by_id === user.id || user.role === 'admin');
  return <div className="page-shell py-9 sm:py-12"><Link to="/home#gatherings" className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />{t('Back to gatherings')}</Link><QueryState loading={query.isPending} error={query.isError} retry={query.refetch}>
    {event ? <><div className="overflow-hidden rounded-2xl"><Image src={event.cover_url || covers[event.image_key] || covers.coffee} alt={t(event.title)} className="h-64 w-full object-cover sm:h-96" fetchPriority="high" /></div><div className="mt-9 grid items-start gap-10 lg:grid-cols-[1fr_340px]"><div><p className="eyebrow text-primary">{t(event.category)}{event.is_sample ? ' · ' + t('Sample gathering') : ''}</p><h1 className="mt-4 font-heading text-4xl leading-tight tracking-tight sm:text-5xl">{t(event.title)}</h1>{event.status === 'cancelled' && <p role="status" className="mt-5 rounded-lg bg-destructive/10 p-4 text-destructive">{t('This gathering has been cancelled by the host.')}</p>}<p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">{event.logo_url ? <Image src={event.logo_url} alt="" fittingType="fit" className="h-10 w-10 rounded-full border border-border bg-card object-contain" /> : <Coffee className="h-4 w-4 text-primary" />}{t('Hosted by {name}', { name: event.host_name })}</p><div className="mt-4"><FollowHostButton event={event} /></div>
    <div className="my-8 grid gap-6 border-y border-border py-7 sm:grid-cols-2"><div className="flex gap-3"><CalendarDays className="mt-1 h-5 w-5 text-primary" /><div><p className="text-sm font-medium capitalize">{dateLabel(event, locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p><p className="mt-2 text-xs text-muted-foreground">{timeLabel(event, locale)} – {new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: event.timezone }).format(new Date(event.ends_at))}</p></div></div><div className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" /><div><p className="text-sm font-medium">{t(event.venue)}</p><p className="mt-2 text-xs text-muted-foreground">{event.city}</p>{!event.is_sample && <a className="mt-2 inline-flex min-h-11 items-center gap-1 text-xs text-primary underline" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(event.venue + ', ' + event.city)} target="_blank" rel="noopener noreferrer">{t('Get directions')} <ArrowUpRight className="h-3 w-3" /></a>}</div></div></div>
    <h2 className="font-heading text-3xl">{t('About this gathering')}</h2><p className="mt-5 whitespace-pre-wrap text-sm leading-8 text-muted-foreground">{t(event.description)}</p><EventMediaDisplay event={event} /><VendorSpotPanel event={event} /><HostRating event={event} /><ReportIncident event={event} />{canManage && <><HostControls event={event} /><AttendeeList eventId={event.id} />{event.price_cents > 0 && <><CheckInRoster eventId={event.id} /><BroadcastComposer eventId={event.id} /></>}</>}</div>{event.price_cents > 0 ? <CheckoutPanel event={event} /> : <RSVPPanel event={event} />}</div></> : <div className="py-16 text-center"><h1 className="font-heading text-3xl">{t('This gathering isn’t here.')}</h1><Link className="pill-button mt-6" to="/home#gatherings">{t('Explore other gatherings')}</Link></div>}
  </QueryState></div>;
}