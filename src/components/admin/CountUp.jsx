import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';
export default function CountUp({ value, format = (n) => Math.round(n).toLocaleString() }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(value) || 0, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: setN });
    return () => c.stop();
  }, [value]);
  return <>{format(n)}</>;
}