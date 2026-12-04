import { MenuAdmin } from '@/components/admin/MenuAdmin';

export const dynamic = 'force-dynamic';

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-nevoa md:flex-row">
      <MenuAdmin />
      <main className="flex-1 overflow-y-auto md:h-screen">
        <div className="mx-auto max-w-6xl p-5 md:p-10">{children}</div>
      </main>
    </div>
  );
}
