import { Header } from '@/components/layout/header';
import { Dashboard } from '@/components/dashboard/dashboard';
import { Footer } from '@/components/layout/footer';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 sm:p-6 md:p-8">
        <Dashboard />
      </main>
      <Footer />
    </div>
  );
}
