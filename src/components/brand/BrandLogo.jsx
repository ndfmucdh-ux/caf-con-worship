import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
export default function BrandLogo({ light = false }) {
  return <Link to="/" aria-label="Café con Worship home" className="brand-lockup shrink-0"><Image src={light ? brand.lightWordmark : brand.wordmark} fittingType="fit" alt="Café con Worship" /></Link>;
}