import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, Badge, Button, Input, Select, Modal, useToast } from '../components/ui';
import { Plus, Search, Trash2, ShieldAlert } from 'lucide-react';

export const UserManagement: React.FC = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Add User Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState('RECEPTIONIST');
  const [submitting, setSubmitting] = useState(false);

  // Doctor Fields
  const [departmentId, setDepartmentId] = useState('');
  const [specialization, setSpecialization] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // In our design, patients list is separate or we can get doctors/receptionists/patients.
      // Let's call /api/doctors and /api/patients and compile a clean list for management
      const [doctorsRes, patientsRes] = await Promise.all([
        api.get('/api/doctors'),
        api.get('/api/patients'),
      ]);

      const doctorsList = (doctorsRes.data.doctors || []).map((doc: any) => ({
        id: doc.id,
        userId: doc.user.id,
        firstName: doc.user.firstName,
        lastName: doc.user.lastName,
        email: doc.user.email,
        phone: doc.user.phone,
        role: 'DOCTOR',
        specialization: doc.specialization,
        departmentName: doc.department.name,
        createdAt: doc.createdAt,
      }));

      const patientsList = (patientsRes.data.patients || []).map((pat: any) => ({
        id: pat.id,
        userId: pat.user.id,
        firstName: pat.user.firstName,
        lastName: pat.user.lastName,
        email: pat.user.email,
        phone: pat.user.phone,
        role: 'PATIENT',
        createdAt: pat.createdAt,
      }));

      setUsers([...doctorsList, ...patientsList]);
    } catch (error) {
      console.error('Error fetching users:', error);
      showToast('Error', 'Unable to fetch user records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/api/doctors/departments');
      setDepartments(response.data.departments || []);
      if (response.data.departments?.length > 0) {
        setDepartmentId(response.data.departments[0].id);
      }
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (selectedRole === 'DOCTOR') {
        if (!departmentId || !specialization) {
          showToast('Required Fields', 'Department and specialization are required for Doctors.', 'error');
          setSubmitting(false);
          return;
        }
        await api.post('/api/doctors', {
          email,
          password,
          firstName,
          lastName,
          phone,
          departmentId,
          specialization,
        });
      } else {
        // Register administrative user directly via auth/register
        await api.post('/api/auth/register', {
          email,
          password,
          firstName,
          lastName,
          phone,
          role: selectedRole,
        });
      }

      showToast('User Created', `Successfully onboarded ${firstName} ${lastName} as ${selectedRole}.`, 'success');
      setIsOpen(false);
      resetForm();
      fetchUsers();
    } catch (error: any) {
      console.error('Error adding user:', error);
      showToast('Error', error.response?.data?.message || 'Failed to create user.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setPhone('');
    setSelectedRole('RECEPTIONIST');
    setSpecialization('');
  };

  const handleDeleteUser = async (userId: string, role: string, profileId: string) => {
    if (confirm('Are you sure you want to permanently delete this user? All associated appointments and clinical logs will be removed.')) {
      try {
        if (role === 'DOCTOR') {
          await api.delete(`/api/doctors/${profileId}`);
        } else if (role === 'PATIENT') {
          await api.delete(`/api/patients/${profileId}`);
        }
        showToast('Deleted', 'User account successfully deleted.', 'success');
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        showToast('Error', 'Unable to delete user profile.', 'error');
      }
    }
  };

  // Filter list
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone && u.phone.includes(search));

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">User Records</h2>
          <p className="text-xs text-slate-400">Onboard doctors, staff, and administer accounts</p>
        </div>
        <Button onClick={() => setIsOpen(true)} className="flex items-center space-x-1">
          <Plus className="w-4 h-4" />
          <span>Add User</span>
        </Button>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="py-4 px-6 flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-full sm:flex-1 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-50/50"
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { label: 'All Roles', value: 'ALL' },
                { label: 'Doctors', value: 'DOCTOR' },
                { label: 'Patients', value: 'PATIENT' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No matching user profiles found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Email / Contact</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="font-semibold text-slate-800">
                        {u.role === 'DOCTOR' ? 'Dr. ' : ''}{u.firstName} {u.lastName}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.role === 'DOCTOR' ? 'info' : 'success'}>
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-slate-700">{u.email}</div>
                      <div className="text-slate-400 text-xs mt-0.5">{u.phone || 'No phone'}</div>
                    </TableCell>
                    <TableCell>
                      {u.role === 'DOCTOR' ? (
                        <span className="text-xs font-medium text-slate-500">
                          {u.specialization} ({u.departmentName})
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Patient profile</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-slate-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        onClick={() => handleDeleteUser(u.userId, u.role, u.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Onboard User Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Onboard Clinic Staff">
        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Sarah"
              required
            />
            <Input
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Jenkins"
              required
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="doc.jenkins@medmate.com"
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 0300"
          />

          <Input
            label="Initial Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password123"
            required
          />

          <Select
            label="Access Role"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            options={[
              { label: 'Doctor', value: 'DOCTOR' },
              { label: 'Receptionist', value: 'RECEPTIONIST' },
              { label: 'Administrator', value: 'ADMIN' },
            ]}
          />

          {/* Doctor-Specific Options */}
          {selectedRole === 'DOCTOR' && (
            <div className="border-t border-slate-100 pt-3 mt-1 space-y-4">
              <Select
                label="Department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                options={departments.map((d) => ({ label: d.name, value: d.id }))}
              />
              <Input
                label="Medical Specialization"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="Pediatrician, Cardiologist"
                required
              />
            </div>
          )}

          <div className="flex space-x-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="w-1/3"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="w-2/3" disabled={submitting}>
              {submitting ? 'Creating...' : 'Onboard User'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default UserManagement;
