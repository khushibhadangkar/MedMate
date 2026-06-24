import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Button, useToast, Input, Select } from '../components/ui';
import { Download, ClipboardList, FileText, Clock, AlertCircle, UploadCloud, Save, User } from 'lucide-react';

export const MedicalHistory: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timelineFilter, setTimelineFilter] = useState('ALL');

  // Report Upload Form States
  const [reportTitle, setReportTitle] = useState('');
  const [reportType, setReportType] = useState('LAB');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submittingFile, setSubmittingFile] = useState(false);

  // Profile Edit Form States
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodType, setBloodType] = useState('A+');
  const [allergies, setAllergies] = useState('');
  const [address, setAddress] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const fetchHistory = async () => {
    if (!user?.patientId) return;
    try {
      const response = await api.get(`/api/patients/${user.patientId}`);
      setData(response.data);
      const pat = response.data.patient;
      if (pat) {
        setFirstName(pat.user.firstName || '');
        setLastName(pat.user.lastName || '');
        setPhone(pat.user.phone || '');
        setDateOfBirth(pat.dateOfBirth ? pat.dateOfBirth.split('T')[0] : '');
        setGender(pat.gender || 'Female');
        setBloodType(pat.bloodType || 'A+');
        setAllergies(pat.allergies || '');
        setAddress(pat.address || '');
        setMedicalHistory(pat.medicalHistory || '');
        setEmergencyName(pat.emergencyName || '');
        setEmergencyPhone(pat.emergencyPhone || '');
      }
    } catch (error) {
      console.error('Error fetching EMR history:', error);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchHistory();
      setLoading(false);
    };
    init();
  }, [user]);

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !selectedFile || !user?.patientId) return;
    setSubmittingFile(true);

    const formData = new FormData();
    formData.append('report', selectedFile);
    formData.append('title', reportTitle);
    formData.append('type', reportType);
    formData.append('patientId', user.patientId);

    try {
      await api.post('/api/medical-records/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      showToast('File Uploaded', 'Medical report/file has been uploaded successfully.', 'success');
      setReportTitle('');
      setSelectedFile(null);
      const fileInput = document.getElementById('report-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      await fetchHistory();
    } catch (error: any) {
      console.error('Error uploading report:', error);
      showToast('Error', error.response?.data?.message || 'Unable to upload and link report.', 'error');
    } finally {
      setSubmittingFile(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.patientId) return;
    setUpdatingProfile(true);

    try {
      await api.put(`/api/patients/${user.patientId}`, {
        firstName,
        lastName,
        phone,
        dateOfBirth,
        gender,
        bloodType,
        allergies,
        address,
        medicalHistory,
        emergencyName,
        emergencyPhone,
      });
      showToast('Profile Updated', 'Your personal information was updated successfully.', 'success');
      await fetchHistory();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      showToast('Error', error.response?.data?.message || 'Unable to update profile.', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  const { patient, timeline } = data || { patient: null, timeline: [] };

  if (!patient) return null;

  const filteredTimeline = timeline.filter((item: any) => {
    if (timelineFilter === 'ALL') return true;
    return item.type === timelineFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">My Electronic Health Record (EHR)</h2>
        <p className="text-xs text-slate-400">View diagnostic timelines, clinic consultation summaries, and medical reports</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          {/* Profile Stats summary */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Health Profile Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs sm:text-sm">
              <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Registered Allergies</p>
                  <p className="mt-1 leading-normal text-xs">{patient.allergies || 'No known allergies reported.'}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Historical Medical Notes</span>
                <p className="text-slate-600 mt-1 leading-relaxed text-xs">
                  {patient.medicalHistory || 'No clinical history summary provided.'}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Blood Group</span>
                <Badge variant="danger" className="mt-1 font-semibold">{patient.bloodType || 'Unknown'}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Upload New Report */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UploadCloud className="w-4.5 h-4.5 text-primary-600" />
                <span>Upload New Report</span>
              </CardTitle>
              <CardDescription>File diagnostics under your EMR history</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleFileUpload} className="space-y-4">
                <Input
                  label="Report Title"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="e.g. CBC Blood Test, Chest X-Ray"
                  required
                  disabled={submittingFile}
                />
                
                <Select
                  label="Report Type"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  options={[
                    { label: 'Laboratory Report', value: 'LAB' },
                    { label: 'Radiology / Imaging', value: 'IMAGING' },
                    { label: 'Other Attachment', value: 'OTHER' },
                  ]}
                  disabled={submittingFile}
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Upload (PDF, Image)</label>
                  <input
                    id="report-file-input"
                    type="file"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 border border-slate-200 p-1 rounded-lg"
                    required
                    disabled={submittingFile}
                  />
                </div>

                <Button type="submit" disabled={submittingFile} className="w-full">
                  {submittingFile ? 'Uploading...' : 'Upload Report'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Personal Information Update */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-4.5 h-4.5 text-primary-600" />
                <span>Personal Information</span>
              </CardTitle>
              <CardDescription>Review and keep your personal file updated</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    disabled={updatingProfile}
                  />
                  <Input
                    label="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    disabled={updatingProfile}
                  />
                </div>

                <Input
                  label="Contact Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={updatingProfile}
                />

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Date of Birth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                    disabled={updatingProfile}
                  />
                  <Select
                    label="Gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    options={[
                      { label: 'Female', value: 'Female' },
                      { label: 'Male', value: 'Male' },
                      { label: 'Other', value: 'Other' },
                    ]}
                    disabled={updatingProfile}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label="Blood Group"
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    options={[
                      { label: 'A+', value: 'A+' },
                      { label: 'A-', value: 'A-' },
                      { label: 'B+', value: 'B+' },
                      { label: 'B-', value: 'B-' },
                      { label: 'AB+', value: 'AB+' },
                      { label: 'AB-', value: 'AB-' },
                      { label: 'O+', value: 'O+' },
                      { label: 'O-', value: 'O-' },
                    ]}
                    disabled={updatingProfile}
                  />
                  <Input
                    label="Registered Allergies"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="e.g. Peanuts, Penicillin"
                    disabled={updatingProfile}
                  />
                </div>

                <Input
                  label="Emergency Contact Name"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  required
                  disabled={updatingProfile}
                />

                <Input
                  label="Emergency Contact Phone"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  required
                  disabled={updatingProfile}
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mailing Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Meadow Lane..."
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 min-h-[60px]"
                    disabled={updatingProfile}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Historical Medical Notes / Conditions</label>
                  <textarea
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    placeholder="Mild asthma diagnosed in childhood..."
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 min-h-[60px]"
                    disabled={updatingProfile}
                  />
                </div>

                <Button type="submit" disabled={updatingProfile} className="w-full">
                  <Save className="w-3.5 h-3.5 mr-1" />
                  {updatingProfile ? 'Saving...' : 'Update Information'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Chronological Timeline Activities */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="flex space-x-2">
            {['ALL', 'MEDICAL_RECORD', 'REPORT'].map((filter) => {
              const labels = {
                ALL: 'Full File',
                MEDICAL_RECORD: 'Consultations',
                REPORT: 'Lab Reports / Files',
              };
              const isSelected = timelineFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => setTimelineFilter(filter)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    isSelected
                      ? 'bg-primary-600 border-transparent text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {labels[filter as keyof typeof labels]}
                </button>
              );
            })}
          </div>

          {filteredTimeline.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-slate-400 text-xs">
                No clinical records matching filter.
              </CardContent>
            </Card>
          ) : (
            <div className="relative pl-6 timeline-line space-y-5">
              {filteredTimeline.map((item: any) => {
                const icons = {
                  APPOINTMENT: <Clock className="w-3.5 h-3.5 text-slate-500" />,
                  MEDICAL_RECORD: <ClipboardList className="w-3.5 h-3.5 text-teal-600" />,
                  REPORT: <FileText className="w-3.5 h-3.5 text-blue-600" />,
                };

                return (
                  <div key={item.id} className="relative">
                    <div className="absolute -left-[27px] top-1.5 p-1 rounded-full border-2 bg-white flex items-center justify-center">
                      {icons[item.type as keyof typeof icons] || <Clock className="w-3.5 h-3.5" />}
                    </div>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-800">{item.title}</h4>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {new Date(item.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-semibold">{item.description}</p>
                        {item.notes && (
                          <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 mt-2 leading-relaxed">
                            {item.notes}
                          </p>
                        )}

                        {item.type === 'REPORT' && (
                          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider">{item.metadata?.fileType}</span>
                            <a
                              href={item.metadata?.filePath}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center text-xs font-semibold text-primary-600 hover:text-primary-800 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5 mr-1" />
                              <span>Download PDF File</span>
                            </a>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default MedicalHistory;
