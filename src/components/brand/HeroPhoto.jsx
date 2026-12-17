import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
export default function HeroPhoto({ alt, className = '', src = brand.hero }) {
  return <div className={`relative overflow-hidden bg-espresso ${className}`}>
    <Image src={src} alt={alt} fetchPriority="high" focalPointX={0.5} focalPointY={0.4} className="absolute inset-0 block h-full w-full max-w-none object-cover" />
  </div>;
}