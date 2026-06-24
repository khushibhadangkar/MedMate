import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Button } from '../components/ui';
import { Pill, AlertCircle, Calendar } from 'lucide-react';

export const Prescriptions: React.FC = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      if (!user?.patientId) return;
      setLoading(true);
      try {
        const response = await api.get(`/api/patients/${user.patientId}`);
        setPrescriptions(response.data.patient?.prescriptions || []);
      } catch (error) {
        console.error('Error fetching prescriptions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  const activeRx = prescriptions.filter((p) => p.status === 'ACTIVE');
  const pastRx = prescriptions.filter((p) => p.status !== 'ACTIVE');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">My Prescriptions</h2>
        <p className="text-xs text-slate-400">View active medications and historical prescriptions</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Active Prescriptions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Pill className="w-4.5 h-4.5 text-teal-600" />
              <span>Active Medications</span>
            </CardTitle>
            <CardDescription>Current therapies and dosage instructions</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {activeRx.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No active prescriptions logged.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Prescribing Doctor</TableHead>
                    <TableHead>Date Issued</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeRx.map((rx) => (
                    <TableRow key={rx.id}>
                      <TableCell className="font-bold text-slate-800">{rx.medication}</TableCell>
                      <TableCell className="text-slate-600 font-medium">{rx.dosage}</TableCell>
                      <TableCell className="text-slate-600">{rx.frequency}</TableCell>
                      <TableCell>
                        <Badge variant="info">{rx.duration}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-700 font-medium">
                        Dr. {rx.doctor.user.firstName} {rx.doctor.user.lastName}
                      </TableCell>
                      <TableCell className="text-slate-500 text-xs">
                        {new Date(rx.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Prescription History */}
        {pastRx.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Prescription History</CardTitle>
              <CardDescription>Completed or discontinued therapies</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Prescribing Doctor</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pastRx.map((rx) => (
                    <TableRow key={rx.id}>
                      <TableCell className="font-bold text-slate-500">{rx.medication}</TableCell>
                      <TableCell className="text-slate-500">{rx.dosage}</TableCell>
                      <TableCell className="text-slate-500">{rx.duration}</TableCell>
                      <TableCell className="text-slate-500">
                        Dr. {rx.doctor.user.firstName} {rx.doctor.user.lastName}
                      </TableCell>
                      <TableCell>
                        <Badge variant="neutral">{rx.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
export default Prescriptions;
