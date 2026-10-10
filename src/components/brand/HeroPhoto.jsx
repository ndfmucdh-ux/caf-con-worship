import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
// The hero file is a square with white bands above/below/sides of the photo; this crops to the photo only.
export default function HeroPhoto({ alt, className = '' }) {
  return <div className={`relative overflow-hidden bg-espresso [container-type:size] ${className}`}>
    <Image src={brand.hero} alt={alt} fittingType="fit" fetchPriority="high" className="absolute left-1/2 top-1/2 block aspect-square max-w-none -translate-x-1/2 -translate-y-1/2 w-[max(104cqw,230cqh)]" />
  </div>;
}