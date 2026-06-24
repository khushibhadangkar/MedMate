import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../components/ui';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Select } from '../components/ui';
import { ArrowLeft } from 'lucide-react';

export const PatientRegistrar: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [email, setEmail] = useState('');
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
  const [medicalHistory, setMedicalHistory] = useState('');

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !firstName || !lastName || !dob || !emergencyName || !emergencyPhone) {
      setError('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      await api.post('/api/patients', {
        email,
        firstName,
        lastName,
        phone,
        dateOfBirth: dob,
        gender,
        bloodType,
        allergies,
        emergencyName,
        emergencyPhone,
        address,
        medicalHistory,
      });

      showToast('Patient Registered', `Patient record for ${firstName} ${lastName} created.`, 'success');
      navigate('/dashboard/receptionist');
    } catch (err: any) {
      console.error('Error during patient registration:', err);
      setError(err.response?.data?.message || 'Patient registration failed');
      showToast('Intake Failed', err.response?.data?.message || 'Unable to register patient.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="p-2">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Patient Intake Form</h2>
          <p className="text-xs text-slate-400">Register new patient demographics and details</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">1. Demographics & Credentials</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="First Name *"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Jane"
                required
              />
              <Input
                label="Last Name *"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Austin"
                required
              />
              <Input
                label="Date of Birth *"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Email Address *"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane.austin@example.com"
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
              <Select
                label="Gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                options={genderOptions}
              />
            </div>

            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 pt-2">2. Emergency Contact & Vital Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Emergency Contact Name *"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="Mark Austin"
                required
              />
              <Input
                label="Emergency Contact Phone *"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+1 (555) 987-6543"
                required
              />
              <Select
                label="Blood Type"
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value)}
                options={bloodTypeOptions}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Home Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Meadow Lane, Green City"
              />
              <Input
                label="Known Allergies"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Penicillin, Peanuts (If none, leave blank)"
              />
            </div>

            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 pt-2">3. Primary Medical History Notes</h3>
            <div>
              <textarea
                value={medicalHistory}
                onChange={(e) => setMedicalHistory(e.target.value)}
                placeholder="Brief medical background notes (e.g. hypertensive since 2021, mild childhood asthma)..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 min-h-[100px]"
              />
            </div>

            <div className="flex space-x-3 pt-3 justify-end border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                disabled={submitting}
                className="w-32"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="w-44">
                {submitting ? 'Registering...' : 'Register Patient'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
export default PatientRegistrar;
