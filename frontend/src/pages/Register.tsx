import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui';
import { Button, Input, Select } from '../components/ui';

export const Register: React.FC = () => {
  const { registerPatient } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');

  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodType, setBloodType] = useState('A+');
  const [allergies, setAllergies] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [address, setAddress] = useState('');

  const genderOptions = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Other', value: 'Other' },
  ];

  const bloodTypeOptions = [
    { label: 'A+', value: 'A+' },
    { label: 'A-', value: 'A-' },
    { label: 'B+', value: 'B+' },
    { label: 'B-', value: 'B-' },
    { label: 'AB+', value: 'AB+' },
    { label: 'AB-', value: 'AB-' },
    { label: 'O+', value: 'O+' },
    { label: 'O-', value: 'O-' },
    { label: 'Unknown', value: 'Unknown' },
  ];

  const handleNext = () => {
    if (step === 1) {
      if (!email || !password || !firstName || !lastName || !phone) {
        setError('Please fill in all credentials');
        return;
      }
      setError('');
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob || !emergencyName || !emergencyPhone) {
      setError('Please fill in required fields: Date of Birth, Emergency Contact Name and Phone');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await registerPatient({
        email,
        password,
        firstName,
        lastName,
        phone,
        patientDetails: {
          dateOfBirth: dob,
          gender,
          bloodType,
          allergies,
          emergencyName,
          emergencyPhone,
          address,
        },
      });
      showToast('Registration complete', 'Your patient profile has been created successfully.', 'success');
      // Redirect handled by Auth context redirect
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      showToast('Registration failed', err.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold text-slate-800">Register Patient Portal</h3>
        <p className="text-xs text-slate-400 mt-1">Create your personal medical file</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-medium text-center">
          {error}
        </div>
      )}

      {step === 1 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Jane"
              required
            />
            <Input
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Austin"
              required
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@example.com"
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 123-4567"
            required
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Button type="button" className="w-full mt-2" onClick={handleNext}>
            Next: Demographics
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date of Birth"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
            />
            <Select
              label="Gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              options={genderOptions}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Blood Type"
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              options={bloodTypeOptions}
            />
            <Input
              label="Allergies (comma separated)"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="Penicillin, Peanuts"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Emergency Contact Name"
              value={emergencyName}
              onChange={(e) => setEmergencyName(e.target.value)}
              placeholder="Mark Austin"
              required
            />
            <Input
              label="Emergency Phone"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              placeholder="+1 (555) 987-6543"
              required
            />
          </div>

          <Input
            label="Home Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="123 Main St, Springfield"
          />

          <div className="flex space-x-3 mt-4">
            <Button
              type="button"
              variant="outline"
              className="w-1/3"
              onClick={() => setStep(1)}
              disabled={submitting}
            >
              Back
            </Button>
            <Button type="submit" className="w-2/3" disabled={submitting}>
              {submitting ? 'Registering...' : 'Register'}
            </Button>
          </div>
        </form>
      )}

      <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          Sign in
        </Link>
      </div>
    </div>
  );
};
export default Register;
