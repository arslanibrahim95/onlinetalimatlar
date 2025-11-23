'use client';

import { useEffect, useRef } from 'react';

interface ScrollSyncProps {
  onSectionInView: (sectionIndex: number) => void;
  sectionIndex: number;
  children: React.ReactNode;
}

export default function ScrollSync({ onSectionInView, sectionIndex, children }: ScrollSyncProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onSectionInView(sectionIndex);
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0.5,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, onSectionInView, sectionIndex]);

  return <div ref={ref}>{children}</div>;
}
