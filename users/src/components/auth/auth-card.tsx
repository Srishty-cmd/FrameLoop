import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <Card className="w-full animate-fade-up rounded-[1.4rem] border-white/10 bg-surface/95 shadow-[0_24px_80px_rgba(0,0,0,0.3)]">
        <CardHeader className="px-6 pb-4 pt-7 sm:px-8 sm:pt-8">
          <h1 className="text-3xl font-semibold leading-tight text-white">{title}</h1>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 px-6 pb-7 sm:px-8 sm:pb-8">
          {children}
          <p className="text-center text-sm text-muted-foreground">{footer}</p>
        </CardContent>
    </Card>
  );
}
