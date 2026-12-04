'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Logo } from '@/components/Logo';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro('');
    const { error } = await createClient().auth.signInWithPassword({ email, password: senha });
    setCarregando(false);
    if (error) return setErro('E-mail ou senha incorretos.');
    router.replace('/admin');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-lilas px-4">
      <form onSubmit={entrar} className="card w-full max-w-sm space-y-4 p-8">
        <div className="text-center">
          <Logo className="text-6xl" />
          <p className="mt-2 text-sm text-ameixa-suave">Entre para gerenciar peças, estoque e pedidos.</p>
        </div>
        <div>
          <label className="label">E-mail</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label">Senha</label>
          <input type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} className="input" />
        </div>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button disabled={carregando} className="btn-primario w-full">{carregando ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </div>
  );
}
