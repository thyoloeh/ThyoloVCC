import { BookOpen, CalendarDays, HandHeart, Home, Sprout, Users, UsersRound, type LucideIcon } from 'lucide-react';

export type Section = { slug: string; name: string; title: string; blurb: string; icon: LucideIcon; tint: string };

export const SECTIONS: Section[] = [
  { slug: 'home', name: 'Home', title: 'Home', blurb: 'Welcome to VCC', icon: Home, tint: 'from-sky-100 to-white' },
  { slug: 'about', name: 'About', title: 'About VCC', blurb: 'Our vision, ministries and leadership', icon: UsersRound, tint: 'from-indigo-100 to-white' },
  { slug: 'ministries', name: 'Ministries', title: 'Ministries', blurb: 'Join and grow in our church ministries', icon: Users, tint: 'from-amber-100 to-white' },
  { slug: 'word-worship', name: 'Word & Worship', title: 'Word & Worship', blurb: 'Sermons, devotionals and Bible study', icon: BookOpen, tint: 'from-violet-100 to-white' },
  { slug: 'events', name: 'Events & Updates', title: 'Events & Updates', blurb: 'Programmes, announcements and gallery', icon: CalendarDays, tint: 'from-blue-100 to-white' },
  { slug: 'projects', name: 'Projects', title: 'Projects', blurb: 'Our church projects and initiatives', icon: Sprout, tint: 'from-green-100 to-white' },
  { slug: 'welfare', name: 'Welfare', title: 'Welfare', blurb: 'Care and support for our people', icon: HandHeart, tint: 'from-rose-100 to-white' },
];

export const MINISTRIES = ['Mighty Men', 'Sarah Women', 'VCC Youth', 'Sunday School'];
export const sectionBySlug = (slug: string) => SECTIONS.find(s => s.slug === slug);
export const LOGO_URL =
  'https://images.fillout.com/orgid-965266/flowpublicid-default/widgetid-default/gUdgodo84H4zCNW7x6zSE1/pasted-image-1798273884256-euv1zvo8.png';
