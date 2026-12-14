import { coverSVG } from '../../lib/ink/shapes';
import { plateSVG, type Plate } from '../../lib/ink/plates';

export function getStaticPaths() {
  return (['cover', 'fold', 'network', 'notebook'] as const).map(shape => ({ params: { shape } }));
}

export function GET({ params }: { params: { shape: 'cover' | Plate } }) {
  const body = params.shape === 'cover' ? coverSVG() : plateSVG(params.shape);
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="none">
      ${body}
    </svg>`, { headers: { 'Content-Type': 'image/svg+xml' } },
  );
}
