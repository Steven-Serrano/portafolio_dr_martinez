import { Star, Cloud, Heart } from 'lucide-react';

export const FloatingStar = ({ className = "", color = "text-amber-300" }) => (
  <Star className={`${className} ${color} fill-current animate-pulse-soft`} />
);

export const FloatingCloud = ({ className = "" }) => (
  <Cloud className={`${className} text-sky-200 fill-current animate-float-slow`} />
);

export const FloatingHeart = ({ className = "" }) => (
  <Heart className={`${className} text-coral-300 fill-current animate-float`} />
);

export const Decorations = () => (
  <>
    <FloatingStar className="absolute top-20 left-10 w-8 h-8" color="text-amber-300" />
    <FloatingStar className="absolute top-40 right-20 w-6 h-6" color="text-amber-200" />
    <FloatingCloud className="absolute top-32 right-1/4 w-16 h-16 opacity-60" />
    <FloatingHeart className="absolute bottom-40 left-1/4 w-6 h-6" />
  </>
);
