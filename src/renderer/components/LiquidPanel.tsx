import { PropsWithChildren } from 'react';
import { useMouseHighlight } from '../hooks/useMouseHighlight';

export function LiquidPanel({ children }: PropsWithChildren) {
  const onMouseMove = useMouseHighlight();
  return (
    <main className="liquid-panel appear" onMouseMove={onMouseMove}>
      <div className="specular" />
      {children}
    </main>
  );
}
