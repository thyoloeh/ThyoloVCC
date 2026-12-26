import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { PageShell } from '../components/ChurchHeader';
import { LoginForm } from '../components/LoginForm';
import { ContentManager } from '../components/ContentManager';
import { AdminsManager } from '../components/AdminsManager';
import { MembersDatabase } from '../components/MembersDatabase';
import { adminLogout, adminMe } from '../lib/admin.functions';
import { clearToken, getToken } from '../lib/session';

export const Route = createFileRoute('/admin')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Administration · VCC' }] }),
  component: AdminPage,
});

function AdminPage() {
  const qc = useQueryClient();
  const [token, setTok] = useState(getToken);
  const me = useQuery({
    queryKey: ['adminMe', token],
    queryFn: () => adminMe({ data: { token } }),
    enabled: !!token,
    retry: false,
  });
  const signOut = async () => {
    await adminLogout({ data: { token } }).catch(() => {});
    clearToken(); qc.clear(); setTok('');
  };

  let body;
  if (!token || me.isError) body = <LoginForm onDone={() => setTok(getToken())} />;
  else if (!me.data) body = <Skeleton className="h-64 rounded-2xl" />;
  else body = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="text-2xl font-bold text-primary">Administration</h2>
          <p className="text-sm text-muted-foreground">Signed in as {me.data.name} · {me.data.role}</p></div>
        <Button variant="outline" onClick={signOut}><LogOut className="h-4 w-4" /> Sign out</Button>
      </div>
      <Tabs defaultValue="content">
        <TabsList className="w-full justify-start overflow-x-auto"><TabsTrigger value="content">Church content</TabsTrigger>
          <TabsTrigger value="members">Members database</TabsTrigger>
          {me.data.role === 'Super Admin' && <TabsTrigger value="admins">Administrators</TabsTrigger>}</TabsList>
        <TabsContent value="content"><ContentManager /></TabsContent>
        <TabsContent value="members"><MembersDatabase /></TabsContent>
        {me.data.role === 'Super Admin' && <TabsContent value="admins"><AdminsManager meId={me.data.id} /></TabsContent>}
      </Tabs>
    </div>
  );

  return (
    <PageShell>
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
      {body}
    </PageShell>
  );
}
