import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Button, Input } from '@techquest/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Shield, Lock, AlertCircle } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { adminTwoFactorEnabled, adminTotpSecret } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [showTotp, setShowTotp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    if (email !== 'admin@techquest.app' || password !== 'admin123') {
      setError('Invalid admin credentials');
      setIsLoading(false);
      return;
    }
    const { setAdminAuth } = useAuthStore.getState();
    setAdminAuth(email, true, ['all']);
    if (adminTwoFactorEnabled && adminTotpSecret) {
      setShowTotp(true);
    } else {
      navigate('/admin');
    }
    setIsLoading(false);
  };
  const handleTotpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    const { verifyAdminTotp } = useAuthStore.getState();
    const isValid = verifyAdminTotp(totpCode);
    setIsLoading(false);
    if (isValid) navigate('/admin');
    else setError('Invalid 2FA code');
  };
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-slate-900 border-slate-800 text-white">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center">
            <Shield className="w-6 h-6 text-purple-400" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
          <p className="text-slate-400 text-sm mt-2">Secure admin panel access</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}
          {!showTotp ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Admin Email" required className="bg-slate-800 border-slate-700" />
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="bg-slate-800 border-slate-700" />
              <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-500" disabled={isLoading}>{isLoading ? 'Verifying...' : 'Sign In'}</Button>
            </form>
          ) : (
            <form onSubmit={handleTotpVerify} className="space-y-4">
              <div className="p-4 bg-slate-800/50 rounded-lg"><Lock className="w-5 h-5 text-purple-400 mx-auto mb-2" /><p className="text-center text-sm text-slate-400">Enter 6-digit code from authenticator app</p></div>
              <Input type="text" value={totpCode} onChange={e => setTotpCode(e.target.value)} placeholder="000000" maxLength={6} className="bg-slate-800 border-slate-700 text-center text-2xl tracking-widest font-mono" />
              <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-500" disabled={isLoading}>{isLoading ? 'Verifying...' : 'Verify & Enter'}</Button>
              <Button variant="ghost" type="button" onClick={() => setShowTotp(false)} className="w-full">Use backup codes instead</Button>
            </form>
          )}
          <a href="/" className="text-sm text-slate-400 hover:text-slate-300 text-center block pt-4 border-t border-slate-800">← Back to Home</a>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLoginPage;