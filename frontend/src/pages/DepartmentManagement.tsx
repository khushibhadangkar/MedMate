import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, Button, Input, Modal, useToast } from '../components/ui';
import { Plus, Building } from 'lucide-react';

export const DepartmentManagement: React.FC = () => {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/doctors/departments');
      setDepartments(response.data.departments || []);
    } catch (error) {
      console.error('Error fetching departments:', error);
      showToast('Error', 'Unable to load departments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setSubmitting(true);

    try {
      await api.post('/api/doctors/departments', { name, description });
      showToast('Created', `Department "${name}" created successfully.`, 'success');
      setIsOpen(false);
      setName('');
      setDescription('');
      fetchDepartments();
    } catch (error: any) {
      console.error('Error creating department:', error);
      showToast('Error', error.response?.data?.message || 'Failed to create department.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Departments</h2>
          <p className="text-xs text-slate-400">Clinic departments and operational wings</p>
        </div>
        <Button onClick={() => setIsOpen(true)} className="flex items-center space-x-1">
          <Plus className="w-4 h-4" />
          <span>Add Department</span>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
            </div>
          ) : departments.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No departments configured yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Department Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Created Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2.5">
                        <div className="p-1.5 bg-primary-50 text-primary-600 rounded-lg">
                          <Building className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-800">{d.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-600 text-xs sm:text-sm">{d.description || 'No description provided'}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-500 text-xs">
                        {new Date(d.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create Department">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Department Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Neurology"
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Treatment of nervous system disorders..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 min-h-[80px]"
            />
          </div>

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
              {submitting ? 'Creating...' : 'Create Department'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default DepartmentManagement;
