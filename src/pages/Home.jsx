import { useState } from 'react';
import Hero from '@/components/home/Hero';
import CategoryStrip from '@/components/home/CategoryStrip';
import GatheringBrowser from '@/components/gatherings/GatheringBrowser';
import OurStory from '@/components/home/OurStory';
export default function Home() {
  const [category, setCategory] = useState('All gatherings');
  return <><Hero /><CategoryStrip selected={category} onSelect={setCategory} /><GatheringBrowser category={category} setCategory={setCategory} /><OurStory /></>;
}