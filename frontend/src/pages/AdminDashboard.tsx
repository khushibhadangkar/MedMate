import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, Badge } from '../components/ui';
import { Users, UserSquare2, CalendarDays, DollarSign, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/api/analytics');
        setData(response.data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  const metrics = data?.metrics || { totalPatients: 0, totalDoctors: 0, appointmentsToday: 0, totalRevenue: 0 };
  const recentActivity = data?.recentActivity || [];
  const patientGrowth = data?.charts?.patientGrowth || [];
  const appointmentStatus = data?.charts?.appointmentStatus || [];
  const departmentPerformance = data?.charts?.departmentPerformance || [];

  // Colors for Recharts pie chart
  const PIE_COLORS = ['#fbbf24', '#3b82f6', '#10b981', '#ef4444']; // PENDING, CONFIRMED, COMPLETED, CANCELLED

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="hover:scale-[1.01] transition-transform">
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Patients</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{metrics.totalPatients}</h4>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:scale-[1.01] transition-transform">
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Doctors</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{metrics.totalDoctors}</h4>
            </div>
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <UserSquare2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:scale-[1.01] transition-transform">
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Appointments Today</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">{metrics.appointmentsToday}</h4>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <CalendarDays className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:scale-[1.01] transition-transform">
          <CardContent className="flex items-center p-6 justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated Revenue</p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">${metrics.totalRevenue}</h4>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Growth (2/3 width on lg) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Patient Registrations</CardTitle>
            <CardDescription>Monthly registrations for the last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#0d9488" strokeWidth={2} fillOpacity={1} fill="url(#colorGrowth)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Appointment Status Ratios (1/3 width on lg) */}
        <Card>
          <CardHeader>
            <CardTitle>Appointment Distribution</CardTitle>
            <CardDescription>Breakdown by appointment status</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex flex-col justify-between">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={appointmentStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {appointmentStatus.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Pie Legends */}
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold mt-2">
              {appointmentStatus.map((entry: any, index: number) => (
                <div key={entry.name} className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                  <span className="text-slate-500 capitalize">{entry.name.toLowerCase()} ({entry.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Performance */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department Load Analysis</CardTitle>
            <CardDescription>Appointments booked by medical department</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={35} name="Total Appointments" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity Log */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Audit Trail</CardTitle>
            <CardDescription>Latest system and user updates</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {recentActivity.map((activity: any) => (
                <div key={activity.id} className="p-4 flex items-start space-x-3 hover:bg-slate-50 transition-colors">
                  <div className="p-1.5 bg-slate-100 text-slate-500 rounded-lg mt-0.5 flex-shrink-0">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-start text-xs font-semibold">
                      <span className="text-slate-700 uppercase tracking-wider text-[10px]">{activity.action}</span>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 truncate">{activity.details}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      By: {activity.user ? `${activity.user.firstName} ${activity.user.lastName}` : 'System'} ({activity.ipAddress})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default AdminDashboard;
