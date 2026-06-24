import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../components/ui';
import { Button, Input } from '../components/ui';

export const ForgotPassword: React.FC = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Email is required');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await api.post('/api/auth/forgot-password', { email });
      setSubmitted(true);
      showToast('Reset link sent', 'If your account exists, a link was dispatched.', 'success');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error occurred');
      showToast('Request failed', 'Unable to initiate password reset.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold text-slate-800">Reset Password</h3>
        <p className="text-xs text-slate-400 mt-1">Get back into your health management console</p>
      </div>

      {submitted ? (
        <div className="space-y-4 text-center">
          <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs leading-relaxed">
            A password reset email has been sent to <strong className="font-semibold">{email}</strong>. 
            Please follow the instructions in the email to recover your account.
          </div>
          <Link to="/login" className="inline-block text-xs font-semibold text-primary-600 hover:text-primary-800">
            Back to login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-medium text-center">
              {error}
            </div>
          )}

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="doctor.john@medmate.com"
            required
            disabled={submitting}
          />

          <Button type="submit" className="w-full mt-2" disabled={submitting}>
            {submitting ? 'Sending Request...' : 'Send Reset Link'}
          </Button>

          <div className="text-center text-xs text-slate-500 pt-2">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
              Sign in
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};
export default ForgotPassword;
