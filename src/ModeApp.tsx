import { lazy, Suspense } from 'react';
const RealApp = lazy(() => import('./real/RealApp'));

export default function ModeApp() {
  return <Suspense fallback={<main><p role="status">Carregant A temps…</p></main>}>
    <RealApp/></Suspense>;
}
