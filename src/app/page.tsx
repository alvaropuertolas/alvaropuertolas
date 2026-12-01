import Work from '@/components/Work';
import NoScroll from '@/components/NoScroll';
import Intro from '@/components/Intro';

export default function Home() {
  return (
    <main id="contenido">
      <NoScroll />
      <Intro />
      <Work />
    </main>
  );
}
