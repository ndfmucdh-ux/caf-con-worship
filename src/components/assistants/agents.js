import { Compass, Users, Ticket, HeartHandshake, Sparkles, Megaphone } from 'lucide-react';
export const assistants = [
  { id: 'gathering_finder', name: 'Gathering finder', blurb: 'Find gatherings and RSVP to free ones.', icon: Compass },
  { id: 'crew_welcome', name: 'Welcome guide', blurb: 'New here? Join a crew and follow local hosts.', icon: HeartHandshake },
  { id: 'crew_matcher', name: 'Crew matcher', blurb: 'Find the crew that fits your city and interests.', icon: Users },
  { id: 'connection_guide', name: 'Connection guide', blurb: 'Conversation starters for your next gathering.', icon: Sparkles },
  { id: 'booking_helper', name: 'Booking helper', blurb: 'Questions about your tickets and bookings.', icon: Ticket },
  { id: 'broadcast_coach', name: 'Broadcast coach', blurb: 'For hosts: write warm messages to your guests.', icon: Megaphone },
];