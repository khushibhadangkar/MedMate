import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Button, Input, Select, useToast } from '../components/ui';
import { CalendarDays, Clock, Trash2, CheckCircle2 } from 'lucide-react';

export const AppointmentScheduler: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appRes, docRes] = await Promise.all([
        api.get('/api/appointments'),
        api.get('/api/doctors'),
      ]);
      setAppointments(appRes.data.appointments || []);
      setDoctors(docRes.data.doctors || []);
      if (docRes.data.doctors?.length > 0) {
        setDoctorId(docRes.data.doctors[0].id);
      }

      // If patient, they only book for themselves, no need to load patient list
      if (currentUser?.role !== 'PATIENT') {
        const patRes = await api.get('/api/patients');
        setPatients(patRes.data.patients || []);
        if (patRes.data.patients?.length > 0) {
          setPatientId(patRes.data.patients[0].id);
        }
      } else {
        setPatientId(currentUser.patientId || '');
      }
    } catch (error) {
      console.error('Error fetching scheduling details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorId || !dateTime || !reason) {
      showToast('Error', 'Please fill in all scheduling fields.', 'error');
      return;
    }
    setSubmitting(true);

    try {
      await api.post('/api/appointments', {
        patientId,
        doctorId,
        dateTime,
        reason,
        notes,
      });

      showToast('Appointment Scheduled', 'Your consultation has been successfully booked.', 'success');
      setReason('');
      setNotes('');
      setDateTime('');
      fetchData();
    } catch (error: any) {
      console.error('Error scheduling:', error);
      showToast('Scheduling Failed', error.response?.data?.message || 'Failed to book appointment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (confirm('Are you sure you want to cancel this appointment booking?')) {
      try {
        await api.put(`/api/appointments/${id}`, { status: 'CANCELLED' });
        showToast('Cancelled', 'Appointment has been cancelled.', 'success');
        fetchData();
      } catch (error) {
        console.error('Error cancelling:', error);
        showToast('Error', 'Unable to cancel appointment.', 'error');
      }
    }
  };

  const handleConfirm = async (id: string) => {
    try {
      await api.put(`/api/appointments/${id}`, { status: 'CONFIRMED' });
      showToast('Confirmed', 'Appointment request confirmed.', 'success');
      fetchData();
    } catch (error) {
      console.error('Error confirming:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Clinic Scheduling & Appointments</h2>
        <p className="text-xs text-slate-400">Book new consultations, reschedule rosters, and manage check-ins</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Form (1/3 width on lg) */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Schedule Consultation</CardTitle>
            <CardDescription>Select date, medical staff, and logs reason</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBookAppointment} className="space-y-4">
              {currentUser?.role !== 'PATIENT' ? (
                <Select
                  label="Select Patient"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  options={patients.map((p) => ({
                    label: `${p.user.firstName} ${p.user.lastName}`,
                    value: p.id,
                  }))}
                />
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Name</label>
                  <Input value={`${currentUser.firstName} ${currentUser.lastName}`} disabled />
                </div>
              )}

              <Select
                label="Assign Doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                options={doctors.map((d) => ({
                  label: `Dr. ${d.user.firstName} ${d.user.lastName} (${d.specialization})`,
                  value: d.id,
                }))}
              />

              <Input
                label="Consultation Date & Time"
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                required
              />

              <Input
                label="Reason for Visit"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Regular cardiac follow-up, mild cough"
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Internal Intake Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Patient reports chest pain since yesterday..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 min-h-[80px]"
                />
              </div>

              <Button type="submit" className="w-full mt-2" disabled={submitting}>
                {submitting ? 'Booking...' : 'Book Appointment'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Schedule List (2/3 width on lg) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Roster List</CardTitle>
            <CardDescription>Trace all active and historic consultations</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="py-12 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
              </div>
            ) : appointments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No scheduled appointments found.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    {currentUser?.role !== 'PATIENT' && <TableHead>Patient</TableHead>}
                    <TableHead>Doctor</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.map((app) => {
                    const dateFormatted = new Date(app.dateTime).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    const badges = {
                      PENDING: <Badge variant="warning">Pending</Badge>,
                      CONFIRMED: <Badge variant="info">Confirmed</Badge>,
                      COMPLETED: <Badge variant="success">Completed</Badge>,
                      CANCELLED: <Badge variant="danger">Cancelled</Badge>,
                    };

                    return (
                      <TableRow key={app.id}>
                        <TableCell className="font-semibold text-slate-700">{dateFormatted}</TableCell>
                        {currentUser?.role !== 'PATIENT' && (
                          <TableCell>
                            <span className="font-semibold text-slate-800">
                              {app.patient.user.firstName} {app.patient.user.lastName}
                            </span>
                          </TableCell>
                        )}
                        <TableCell>
                          <div className="font-medium text-slate-700">Dr. {app.doctor.user.firstName}</div>
                          <div className="text-[10px] text-slate-400 font-semibold">{app.doctor.specialization}</div>
                        </TableCell>
                        <TableCell className="text-slate-500 font-medium text-xs max-w-xs truncate">{app.reason}</TableCell>
                        <TableCell>{badges[app.status as keyof typeof badges] || <Badge>{app.status}</Badge>}</TableCell>
                        <TableCell className="text-right space-x-2">
                          {currentUser?.role === 'RECEPTIONIST' && app.status === 'PENDING' && (
                            <Button
                              onClick={() => handleConfirm(app.id)}
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:bg-green-50 p-1"
                              title="Confirm Appointment"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                          )}
                          
                          {app.status !== 'CANCELLED' && app.status !== 'COMPLETED' && (
                            <Button
                              onClick={() => handleCancel(app.id)}
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:bg-red-50 p-1"
                              title="Cancel Booking"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </TableCell>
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
export default AppointmentScheduler;
