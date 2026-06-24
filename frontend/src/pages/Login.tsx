import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui';
import { Button, Input } from '../components/ui';
import { KeyRound, Mail } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await login(email, password);
      showToast('Welcome back!', 'Logged in successfully.', 'success');
      // Redirect happens in Auth Router, but let's force route just in case
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
      showToast('Login failed', err.message || 'Invalid email or password', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold text-slate-800">Sign in to your account</h3>
        <p className="text-xs text-slate-400 mt-1">Access clinical portal and patient files</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-medium text-center animate-shake">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Mail className="absolute left-3 top-9.5 w-4 h-4 text-slate-400" />
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="doctor.john@medmate.com"
            className="pl-10"
            required
            disabled={submitting}
          />
        </div>

        <div className="relative">
          <KeyRound className="absolute left-3 top-9.5 w-4 h-4 text-slate-400" />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="pl-10"
            required
            disabled={submitting}
          />
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded"
            />
            <label htmlFor="remember-me" className="ml-2 font-medium text-slate-500">
              Remember me
            </label>
          </div>

          <Link to="/forgot-password" className="font-semibold text-primary-600 hover:text-primary-700">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="w-full mt-2" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
        Need patient portal access?{' '}
        <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
          Create an account
        </Link>
      </div>
    </div>
  );
};
export default Login;
