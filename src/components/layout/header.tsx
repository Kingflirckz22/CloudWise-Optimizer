import { CloudCog } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-card border-b sticky top-0 z-10">
      <div className="container mx-auto flex items-center gap-3 h-16">
        <CloudCog className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-headline font-bold text-foreground">
          CloudWise Optimizer
        </h1>
      </div>
    </header>
  );
}
