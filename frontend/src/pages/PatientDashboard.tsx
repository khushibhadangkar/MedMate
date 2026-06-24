import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Button, useToast } from '../components/ui';
import { CalendarDays, Pill, FileText, Activity } from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatientData = async () => {
      if (!user?.patientId) return;
      setLoading(true);
      try {
        const response = await api.get(`/api/patients/${user.patientId}`);
        setData(response.data);
      } catch (error) {
        console.error('Error fetching patient data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPatientData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  const { patient } = data || { patient: null };
  if (!patient) return null;

  const upcomingAppointments = patient.appointments.filter(
    (a: any) => new Date(a.dateTime).getTime() > Date.now() && a.status !== 'CANCELLED'
  );
  const activePrescriptions = patient.prescriptions.filter((p: any) => p.status === 'ACTIVE');
  const recentReports = patient.reports.slice(0, 3);

  // Get nearest appointment
  const nearestApp = upcomingAppointments.length > 0 ? upcomingAppointments[upcomingAppointments.length - 1] : null;
  const nearestAppDate = nearestApp
    ? new Date(nearestApp.dateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'No upcoming consultations';

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-primary-700 to-teal-800 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold">Welcome back, {user?.firstName}</h2>
          <p className="text-xs text-primary-100 mt-1">Access your medical diagnostics, prescriptions history, and book appointments</p>
        </div>
        <Button onClick={() => navigate('/dashboard/patient/appointments')} className="bg-white text-primary-800 hover:bg-slate-100 border-none font-semibold">
          Book New Consultation
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Next Appointment</p>
              <h4 className="text-sm font-bold text-slate-800 mt-1.5 truncate max-w-[150px]">{nearestAppDate}</h4>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <CalendarDays className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Prescriptions</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{activePrescriptions.length}</h4>
            </div>
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <Pill className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Blood Type</p>
              <h4 className="text-2xl font-bold text-red-600 mt-1">{patient.bloodType || 'Unknown'}</h4>
            </div>
            <div className="p-3 bg-red-50 text-red-600 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lab Reports</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{patient.reports.length}</h4>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Prescriptions (1/3 width on lg) */}
        <Card>
          <CardHeader>
            <CardTitle>Active Medications</CardTitle>
            <CardDescription>Prescriptions approved by your clinic doctors</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {activePrescriptions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No active medications currently prescribed.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activePrescriptions.map((rx: any) => (
                  <div key={rx.id} className="p-4 flex items-start space-x-3">
                    <div className="p-2 bg-teal-50 text-teal-600 rounded-xl mt-0.5">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{rx.medication}</p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{rx.dosage} - {rx.frequency}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Prescribed by Dr. {rx.doctor.user.firstName}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming appointments list (2/3 width on lg) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming Consultations</CardTitle>
            <CardDescription>Scheduled calendar bookings</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingAppointments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No upcoming appointments scheduled.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {upcomingAppointments.map((app: any) => {
                    const dateFormatted = new Date(app.dateTime).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    const badges = {
                      PENDING: <Badge variant="warning">Pending Approval</Badge>,
                      CONFIRMED: <Badge variant="info">Confirmed</Badge>,
                    };

                    return (
                      <TableRow key={app.id}>
                        <TableCell className="font-semibold text-slate-700">{dateFormatted}</TableCell>
                        <TableCell>
                          <span className="font-semibold text-slate-800">Dr. {app.doctor.user.firstName} {app.doctor.user.lastName}</span>
                        </TableCell>
                        <TableCell className="text-slate-500 font-medium text-xs truncate max-w-xs">{app.reason}</TableCell>
                        <TableCell>{badges[app.status as keyof typeof badges] || <Badge>{app.status}</Badge>}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default PatientDashboard;
