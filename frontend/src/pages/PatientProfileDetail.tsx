import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Input,
  Select,
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  useToast,
} from '../components/ui';
import {
  User,
  Phone,
  MapPin,
  ShieldAlert,
  ClipboardList,
  Pill,
  FilePlus,
  Clock,
  ArrowLeft,
  Calendar,
  FileText,
  PlusCircle,
  Download,
} from 'lucide-react';

export const PatientProfileDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get('appointmentId');
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');
  const [timelineFilter, setTimelineFilter] = useState('ALL');

  // EMR Form States
  const [diagnosis, setDiagnosis] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [recordType, setRecordType] = useState('DIAGNOSIS');

  // Prescription Form States
  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [rxNotes, setRxNotes] = useState('');

  // Report File Form States
  const [reportTitle, setReportTitle] = useState('');
  const [reportType, setReportType] = useState('LAB');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [submittingRecord, setSubmittingRecord] = useState(false);
  const [submittingRx, setSubmittingRx] = useState(false);
  const [submittingFile, setSubmittingFile] = useState(false);

  const fetchPatientProfile = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/patients/${id}`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching patient profile:', error);
      showToast('Error', 'Unable to retrieve patient EMR profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientProfile();
  }, [id]);

  const handleAddClinicalRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis) return;
    setSubmittingRecord(true);

    try {
      await api.post('/api/medical-records', {
        patientId: id,
        appointmentId: appointmentId || undefined,
        diagnosis,
        notes: clinicalNotes,
        type: recordType,
      });

      showToast('Record Saved', 'Clinical entry added to patient history.', 'success');
      setDiagnosis('');
      setClinicalNotes('');
      fetchPatientProfile();
      setActiveTab('timeline');
    } catch (error) {
      console.error('Error adding medical record:', error);
      showToast('Error', 'Failed to save clinical record.', 'error');
    } finally {
      setSubmittingRecord(false);
    }
  };

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medication || !dosage || !frequency || !duration) return;
    setSubmittingRx(true);

    try {
      await api.post('/api/medical-records/prescriptions', {
        patientId: id,
        medication,
        dosage,
        frequency,
        duration,
        notes: rxNotes,
      });

      showToast('Prescription Written', `Prescription for ${medication} has been saved.`, 'success');
      setMedication('');
      setDosage('');
      setFrequency('');
      setDuration('');
      setRxNotes('');
      fetchPatientProfile();
      setActiveTab('timeline');
    } catch (error) {
      console.error('Error writing prescription:', error);
      showToast('Error', 'Unable to write prescription.', 'error');
    } finally {
      setSubmittingRx(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !selectedFile) return;
    setSubmittingFile(true);

    const formData = new FormData();
    formData.append('report', selectedFile);
    formData.append('title', reportTitle);
    formData.append('type', reportType);
    formData.append('patientId', id || '');

    try {
      await api.post('/api/medical-records/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      showToast('File Uploaded', 'Medical report/file has been linked successfully.', 'success');
      setReportTitle('');
      setSelectedFile(null);
      fetchPatientProfile();
      setActiveTab('timeline');
    } catch (error) {
      console.error('Error uploading report:', error);
      showToast('Error', 'Unable to upload and link report.', 'error');
    } finally {
      setSubmittingFile(false);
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

  if (!patient) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400 text-sm">Patient not found</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  // Filter timeline items
  const filteredTimeline = timeline.filter((item: any) => {
    if (timelineFilter === 'ALL') return true;
    return item.type === timelineFilter;
  });

  return (
    <div className="space-y-6">
      {/* Back Header */}
      <div className="flex items-center space-x-3">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="p-2">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {patient.user.firstName} {patient.user.lastName}
          </h2>
          <p className="text-xs text-slate-400">EMR File ID: {patient.id}</p>
        </div>
      </div>

      {/* Grid Layout: Left Column = Info Summary, Right Column = Tabs & Timelines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Demographics Panel */}
        <Card className="h-fit">
          <CardHeader className="bg-slate-50/50">
            <CardTitle className="flex items-center space-x-2">
              <User className="w-4 h-4 text-primary-600" />
              <span>Demographics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Date of Birth</span>
                <span className="text-slate-700 font-medium">{new Date(patient.dateOfBirth).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Gender</span>
                <span className="text-slate-700 font-medium">{patient.gender}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Blood Type</span>
                <Badge variant="danger" className="mt-1 font-semibold">{patient.bloodType || 'N/A'}</Badge>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Phone</span>
                <span className="text-slate-700 flex items-center mt-1 text-xs">
                  <Phone className="w-3.5 h-3.5 text-slate-400 mr-1" />
                  <span>{patient.user.phone || 'N/A'}</span>
                </span>
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Address</span>
              <span className="text-slate-700 flex items-start mt-1 text-xs">
                <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1 mt-0.5 flex-shrink-0" />
                <span>{patient.address || 'No address logged'}</span>
              </span>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Emergency Contact</span>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/50 mt-1.5 space-y-1">
                <p className="text-xs font-semibold text-slate-700">{patient.emergencyName}</p>
                <p className="text-[10px] text-slate-500 font-mono flex items-center mt-0.5">
                  <Phone className="w-3 h-3 mr-1 text-slate-400" />
                  <span>{patient.emergencyPhone}</span>
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center text-red-600">
                <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                <span>Critical Allergies</span>
              </span>
              <p className="text-xs text-red-700 font-semibold bg-red-50 p-2 rounded-lg border border-red-100 mt-1.5 leading-relaxed">
                {patient.allergies || 'No known allergies reported.'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Right Tab Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="summary" activeValue={activeTab} onClick={setActiveTab}>
                EMR Overview
              </TabsTrigger>
              <TabsTrigger value="timeline" activeValue={activeTab} onClick={setActiveTab}>
                Timeline & Visit History
              </TabsTrigger>
              {currentUser?.role === 'DOCTOR' && (
                <TabsTrigger value="clinicalActions" activeValue={activeTab} onClick={setActiveTab}>
                  Clinical Operations
                </TabsTrigger>
              )}
            </TabsList>

            {/* TAB: Summary */}
            <TabsContent value="summary" activeValue={activeTab}>
              <Card>
                <CardHeader>
                  <CardTitle>Medical History & Notes</CardTitle>
                  <CardDescription>Clinical summary notes logged for this patient</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed text-slate-700 text-sm">
                    {patient.medicalHistory || 'No historical medical notes logged for this patient.'}
                  </div>

                  <div className="pt-2">
                    <h4 className="text-sm font-semibold text-slate-800 mb-3">Active Medications</h4>
                    {patient.prescriptions.filter((p: any) => p.status === 'ACTIVE').length === 0 ? (
                      <p className="text-xs text-slate-400">No active medications currently prescribed.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {patient.prescriptions.filter((p: any) => p.status === 'ACTIVE').map((rx: any) => (
                          <div key={rx.id} className="p-3 bg-teal-50/50 border border-teal-100 rounded-xl flex items-start space-x-2.5">
                            <div className="p-1.5 bg-teal-100 text-teal-700 rounded-lg">
                              <Pill className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{rx.medication}</p>
                              <p className="text-[10px] text-slate-500 font-medium mt-0.5">{rx.dosage} - {rx.frequency}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">Duration: {rx.duration}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB: Timeline */}
            <TabsContent value="timeline" activeValue={activeTab}>
              <div className="space-y-4">
                {/* Timeline Filters */}
                <div className="flex space-x-2">
                  {['ALL', 'MEDICAL_RECORD', 'PRESCRIPTION', 'REPORT'].map((filter) => {
                    const labels = {
                      ALL: 'All Activities',
                      MEDICAL_RECORD: 'Consultations',
                      PRESCRIPTION: 'Medications',
                      REPORT: 'Reports & Files',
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

                {/* Vertical Timeline */}
                {filteredTimeline.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-slate-400 text-xs">
                      No records match the selected filter.
                    </CardContent>
                  </Card>
                ) : (
                  <div className="relative pl-6 timeline-line space-y-5">
                    {filteredTimeline.map((item: any) => {
                      const icons = {
                        APPOINTMENT: <Calendar className="w-3.5 h-3.5 text-slate-500" />,
                        MEDICAL_RECORD: <ClipboardList className="w-3.5 h-3.5 text-teal-600" />,
                        REPORT: <FileText className="w-3.5 h-3.5 text-blue-600" />,
                      };
                      const bgColors = {
                        APPOINTMENT: 'bg-slate-100 border-slate-200',
                        MEDICAL_RECORD: 'bg-teal-50 border-teal-200',
                        REPORT: 'bg-blue-50 border-blue-200',
                      };

                      return (
                        <div key={item.id} className="relative group">
                          {/* Timeline Dot Icon */}
                          <div className={`absolute -left-[27px] top-1.5 p-1 rounded-full border-2 bg-white flex items-center justify-center`}>
                            {icons[item.type as keyof typeof icons] || <Clock className="w-3.5 h-3.5" />}
                          </div>

                          {/* Detail Card */}
                          <Card className="hover:border-slate-300 transition-colors">
                            <CardContent className="p-4">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                                <h4 className="text-xs sm:text-sm font-bold text-slate-800">{item.title}</h4>
                                <span className="text-[10px] text-slate-400 font-semibold">
                                  {new Date(item.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-1 font-semibold">{item.description}</p>
                              {item.notes && (
                                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 mt-2 leading-relaxed">
                                  {item.notes}
                                </p>
                              )}

                              {/* Download link for files */}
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
                                    <span>Download Report</span>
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
            </TabsContent>

            {/* TAB: Actions (Doctor only) */}
            {currentUser?.role === 'DOCTOR' && (
              <TabsContent value="clinicalActions" activeValue={activeTab}>
                <div className="space-y-6">
                  {/* Action 1: Add Diagnosis */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <PlusCircle className="w-4 h-4 text-teal-600" />
                        <span>Add Diagnosis & Consultation Entry</span>
                      </CardTitle>
                      {appointmentId && (
                        <CardDescription className="text-primary-600 font-semibold">
                          Attaching to active appointment roster. Saving will auto-complete consultation.
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleAddClinicalRecord} className="space-y-4">
                        <Input
                          label="Core Diagnosis / Medical Reason"
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                          placeholder="Stage 1 Hypertension, Bronchitis"
                          required
                        />
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Clinical Examination Notes</label>
                          <textarea
                            value={clinicalNotes}
                            onChange={(e) => setClinicalNotes(e.target.value)}
                            placeholder="Physical exam findings, vitals check, symptoms overview..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 min-h-[100px]"
                            required
                          />
                        </div>
                        <Button type="submit" disabled={submittingRecord} className="w-full">
                          {submittingRecord ? 'Saving Record...' : 'Save Consultation Entry'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  {/* Action 2: Write Prescription */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <PlusCircle className="w-4 h-4 text-teal-600" />
                        <span>Write Prescription</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleAddPrescription} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            label="Medication Name"
                            value={medication}
                            onChange={(e) => setMedication(e.target.value)}
                            placeholder="Amoxicillin 500mg"
                            required
                          />
                          <Input
                            label="Dosage"
                            value={dosage}
                            onChange={(e) => setDosage(e.target.value)}
                            placeholder="1 capsule"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            label="Frequency"
                            value={frequency}
                            onChange={(e) => setFrequency(e.target.value)}
                            placeholder="Three times daily after meals"
                            required
                          />
                          <Input
                            label="Duration"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            placeholder="7 days"
                            required
                          />
                        </div>

                        <Input
                          label="Special Pharmacy Instructions"
                          value={rxNotes}
                          onChange={(e) => setRxNotes(e.target.value)}
                          placeholder="Finish entire prescription, take with plenty of water"
                        />

                        <Button type="submit" disabled={submittingRx} className="w-full">
                          {submittingRx ? 'Prescribing...' : 'Issue Prescription'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  {/* Action 3: Upload Report PDF */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <FilePlus className="w-4 h-4 text-blue-600" />
                        <span>Upload Lab/Imaging Report</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleFileUpload} className="space-y-4">
                        <Input
                          label="Report Title"
                          value={reportTitle}
                          onChange={(e) => setReportTitle(e.target.value)}
                          placeholder="Urinalysis panel, Chest X-Ray"
                          required
                        />

                        <Select
                          label="Report Type"
                          value={reportType}
                          onChange={(e) => setReportType(e.target.value)}
                          options={[
                            { label: 'Laboratory Report', value: 'LAB' },
                            { label: 'Radiology / Imaging Report', value: 'IMAGING' },
                            { label: 'Other Attachment', value: 'OTHER' },
                          ]}
                        />

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Upload (PDF, JPG, PNG)</label>
                          <input
                            type="file"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setSelectedFile(e.target.files[0]);
                              }
                            }}
                            className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 border border-slate-200 p-1.5 rounded-lg"
                            required
                          />
                        </div>

                        <Button type="submit" disabled={submittingFile} className="w-full bg-blue-600 hover:bg-blue-700">
                          {submittingFile ? 'Uploading File...' : 'Upload & Link File'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </div>
    </div>
  );
};
export default PatientProfileDetail;
