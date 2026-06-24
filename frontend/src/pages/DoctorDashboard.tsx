import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Button, useToast } from '../components/ui';
import { CalendarDays, Clock, FileText, CheckCircle, Eye } from 'lucide-react';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTodayAppointments = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/appointments?doctorId=${user?.doctorId}`);
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error('Error loading doctor appointments:', error);
      showToast('Error', 'Failed to retrieve today\'s appointments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.doctorId) {
      fetchTodayAppointments();
    }
  }, [user]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/api/appointments/${id}`, { status });
      showToast('Status Updated', `Appointment marked as ${status.toLowerCase()}.`, 'success');
      fetchTodayAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
      showToast('Error', 'Unable to update appointment.', 'error');
    }
  };

  const todayStr = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Filter appointments for today
  const todayApps = appointments.filter((app) => {
    const appDate = new Date(app.dateTime).toDateString();
    const todayDate = new Date().toDateString();
    return appDate === todayDate;
  });

  const completedCount = todayApps.filter((a) => a.status === 'COMPLETED').length;
  const pendingCount = todayApps.filter((a) => a.status === 'PENDING').length;
  const confirmedCount = todayApps.filter((a) => a.status === 'CONFIRMED').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-primary-700 to-teal-800 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold">Welcome back, Dr. {user?.firstName} {user?.lastName}</h2>
          <p className="text-xs text-primary-100 mt-1">Today is {todayStr} | You have {todayApps.length} appointments scheduled for today.</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={() => navigate('/dashboard/doctor/patients')} variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
            Access EMR Files
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed Today</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{completedCount}</h4>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirmed Today</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{confirmedCount}</h4>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <CalendarDays className="w-5 h-5" />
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
      </div>

      {/* Today's appointments schedule list */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Consultation Schedule</CardTitle>
          <CardDescription>Roster for clinic walk-ins and bookings</CardDescription>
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
                  <TableHead>Patient</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {todayApps.map((app) => {
                  const appTime = new Date(app.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  
                  const badges = {
                    PENDING: <Badge variant="warning">Pending</Badge>,
                    CONFIRMED: <Badge variant="info">Confirmed</Badge>,
                    COMPLETED: <Badge variant="success">Completed</Badge>,
                    CANCELLED: <Badge variant="danger">Cancelled</Badge>,
                  };

                  return (
                    <TableRow key={app.id}>
                      <TableCell className="font-semibold text-slate-700 flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{appTime}</span>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-slate-800">
                          {app.patient.user.firstName} {app.patient.user.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Phone: {app.patient.user.phone || 'N/A'}</div>
                      </TableCell>
                      <TableCell className="text-slate-600 font-medium">{app.reason}</TableCell>
                      <TableCell>{badges[app.status as keyof typeof badges] || <Badge>{app.status}</Badge>}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          onClick={() => navigate(`/dashboard/doctor/patients/${app.patientId}?appointmentId=${app.id}`)}
                          variant="outline"
                          size="sm"
                          className="px-2.5 py-1 text-xs"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          <span>View EMR</span>
                        </Button>
                        
                        {app.status === 'PENDING' && (
                          <Button
                            onClick={() => updateStatus(app.id, 'CONFIRMED')}
                            variant="primary"
                            size="sm"
                            className="px-2.5 py-1 text-xs bg-blue-600 hover:bg-blue-700"
                          >
                            <span>Confirm</span>
                          </Button>
                        )}

                        {app.status !== 'COMPLETED' && app.status !== 'CANCELLED' && (
                          <Button
                            onClick={() => updateStatus(app.id, 'CANCELLED')}
                            variant="ghost"
                            size="sm"
                            className="px-2.5 py-1 text-xs text-red-500 hover:bg-red-50"
                          >
                            <span>Cancel</span>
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
  );
};
export default DoctorDashboard;
