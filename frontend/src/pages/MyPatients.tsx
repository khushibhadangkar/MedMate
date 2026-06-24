import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Card, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Button, Input } from '../components/ui';
import { Search, ChevronRight, Eye } from 'lucide-react';

export const MyPatients: React.FC = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/patients?search=${search}`);
      setPatients(response.data.patients || []);
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPatients();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Assigned Patients</h2>
        <p className="text-xs text-slate-400">Search patient databases and review electronic clinical histories</p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="py-4 px-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search patients by name, patient ID, or phone number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-slate-50/50"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
            </div>
          ) : patients.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No patient files match the search criteria.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Age / Gender</TableHead>
                  <TableHead>Blood Group</TableHead>
                  <TableHead>Key Allergies</TableHead>
                  <TableHead>Contact Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((pat) => {
                  // Calculate age
                  const birthDate = new Date(pat.dateOfBirth);
                  const today = new Date();
                  let age = today.getFullYear() - birthDate.getFullYear();
                  const m = today.getMonth() - birthDate.getMonth();
                  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                  }

                  return (
                    <TableRow key={pat.id}>
                      <TableCell>
                        <div className="font-semibold text-slate-800">
                          {pat.user.firstName} {pat.user.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">ID: {pat.id}</div>
                      </TableCell>
                      <TableCell className="text-slate-600 font-medium">
                        {age} yrs / {pat.gender}
                      </TableCell>
                      <TableCell>
                        <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-red-50 text-red-700 border border-red-100">
                          {pat.bloodType || 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-slate-500 text-xs font-medium">
                        {pat.allergies || 'No known allergies'}
                      </TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs">{pat.user.phone || 'No phone number'}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          onClick={() => navigate(`/dashboard/doctor/patients/${pat.id}`)}
                          variant="ghost"
                          size="sm"
                          className="text-primary-600 hover:text-primary-800 hover:bg-primary-50 px-2.5 py-1 text-xs"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          <span>Open File</span>
                        </Button>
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
export default MyPatients;
