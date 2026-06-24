import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Button, useToast } from '../components/ui';
import { Users, CalendarDays, ClipboardCheck, Clock, UserPlus } from 'lucide-react';

export const ReceptionistDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTodayAppointments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/appointments');
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error('Error fetching receptionist appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodayAppointments();
  }, []);

  const handleCheckIn = async (appointmentId: string) => {
    try {
      await api.put(`/api/appointments/${appointmentId}`, { status: 'CONFIRMED' });
      showToast('Checked In', 'Patient checked in successfully. Doctor has been notified.', 'success');
      fetchTodayAppointments();
    } catch (error) {
      console.error('Error during check-in:', error);
      showToast('Error', 'Unable to check in patient.', 'error');
    }
  };

  const todayDateStr = new Date().toDateString();
  const todayApps = appointments.filter((app) => new Date(app.dateTime).toDateString() === todayDateStr);

  const checkInsCount = todayApps.filter((a) => a.status === 'CONFIRMED').length;
  const completedCount = todayApps.filter((a) => a.status === 'COMPLETED').length;
  const pendingCount = todayApps.filter((a) => a.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Upper Receptionist Banner */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Reception Desk Control Center</h2>
          <p className="text-xs text-slate-400 mt-0.5">Register walk-ins, schedule appointments, and coordinate daily check-ins</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={() => navigate('/dashboard/receptionist/register-patient')} className="flex items-center space-x-1.5 bg-primary-600 hover:bg-primary-700">
            <UserPlus className="w-4 h-4" />
            <span>Register Walk-In</span>
          </Button>
          <Button onClick={() => navigate('/dashboard/receptionist/appointments')} variant="outline" className="flex items-center space-x-1.5">
            <CalendarDays className="w-4 h-4" />
            <span>Book Appointment</span>
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Scheduled Today</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{todayApps.length}</h4>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <CalendarDays className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Checked In (Waiting)</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{checkInsCount}</h4>
            </div>
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Roster</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{pendingCount}</h4>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed Consults</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{completedCount}</h4>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Roster Check-ins Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Roster & Patient Check-Ins</CardTitle>
          <CardDescription>Roster checklist for patient arrivals and triage wait times</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
            </div>
          ) : todayApps.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No appointments scheduled for today.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Assigned Doctor</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {todayApps.map((app) => {
                  const appTime = new Date(app.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  
                  const badges = {
                    PENDING: <Badge variant="warning">Pending Check-in</Badge>,
                    CONFIRMED: <Badge variant="info">Checked In (Waiting)</Badge>,
                    COMPLETED: <Badge variant="success">Completed</Badge>,
                    CANCELLED: <Badge variant="danger">Cancelled</Badge>,
                  };

                  return (
                    <TableRow key={app.id}>
                      <TableCell className="font-semibold text-slate-700">{appTime}</TableCell>
                      <TableCell>
                        <div className="font-semibold text-slate-800">
                          {app.patient.user.firstName} {app.patient.user.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Phone: {app.patient.user.phone || 'N/A'}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-700">
                          Dr. {app.doctor.user.firstName} {app.doctor.user.lastName}
                        </div>
                        <div className="text-[10px] text-primary-600 font-semibold">{app.doctor.department.name}</div>
                      </TableCell>
                      <TableCell className="text-slate-500 font-medium text-xs truncate max-w-xs">{app.reason}</TableCell>
                      <TableCell>{badges[app.status as keyof typeof badges] || <Badge>{app.status}</Badge>}</TableCell>
                      <TableCell className="text-right">
                        {app.status === 'PENDING' && (
                          <Button
                            onClick={() => handleCheckIn(app.id)}
                            variant="primary"
                            size="sm"
                            className="bg-teal-600 hover:bg-teal-700 px-3 py-1 text-xs"
                          >
                            <span>Check In</span>
                          </Button>
                        )}
                        {app.status === 'CONFIRMED' && (
                          <span className="text-xs font-semibold text-slate-400 italic">Waiting for doc</span>
                        )}
                        {app.status === 'COMPLETED' && (
                          <span className="text-xs font-semibold text-green-600">Consult Done</span>
                        )}
                        {app.status === 'CANCELLED' && (
                          <span className="text-xs font-semibold text-red-500">Cancelled</span>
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
  );
};
export default ReceptionistDashboard;
