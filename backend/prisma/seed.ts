import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Clean the database
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();

  console.log('Database cleaned.');

  const passwordHash = bcrypt.hashSync('password123', 10);

  // 1. Create Departments
  const cardiology = await prisma.department.create({
    data: { name: 'Cardiology', description: 'Heart and cardiovascular care' },
  });
  const pediatrics = await prisma.department.create({
    data: { name: 'Pediatrics', description: 'Children health and medical care' },
  });
  const orthopedics = await prisma.department.create({
    data: { name: 'Orthopedics', description: 'Musculoskeletal system care' },
  });
  const generalMedicine = await prisma.department.create({
    data: { name: 'General Medicine', description: 'Primary healthcare and general checkups' },
  });

  console.log('Departments created.');

  // 2. Create Admin
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@medmate.com',
      passwordHash,
      role: 'ADMIN',
      firstName: 'Admin',
      lastName: 'User',
      phone: '+15550100',
    },
  });

  // 3. Create Receptionists
  const receptionistUser1 = await prisma.user.create({
    data: {
      email: 'receptionist@medmate.com',
      passwordHash,
      role: 'RECEPTIONIST',
      firstName: 'Alice',
      lastName: 'Smith',
      phone: '+15550200',
    },
  });

  console.log('Admin and Receptionist created.');

  // 4. Create Doctors
  const doctorData = [
    {
      email: 'doctor.john@medmate.com',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+15550301',
      specialization: 'Cardiologist',
      depId: cardiology.id,
      schedule: '{"Monday":["09:00-13:00","14:00-17:00"],"Wednesday":["09:00-13:00"],"Friday":["14:00-17:00"]}',
    },
    {
      email: 'doctor.sarah@medmate.com',
      firstName: 'Sarah',
      lastName: 'Jenkins',
      phone: '+15550302',
      specialization: 'Pediatrician',
      depId: pediatrics.id,
      schedule: '{"Tuesday":["10:00-15:00"],"Thursday":["10:00-15:00"]}',
    },
    {
      email: 'doctor.david@medmate.com',
      firstName: 'David',
      lastName: 'Miller',
      phone: '+15550303',
      specialization: 'Orthopedic Surgeon',
      depId: orthopedics.id,
      schedule: '{"Monday":["13:00-18:00"],"Thursday":["09:00-13:00"]}',
    },
    {
      email: 'doctor.emily@medmate.com',
      firstName: 'Emily',
      lastName: 'Watson',
      phone: '+15550304',
      specialization: 'General Practitioner',
      depId: generalMedicine.id,
      schedule: '{"Monday":["09:00-17:00"],"Tuesday":["09:00-17:00"],"Wednesday":["09:00-17:00"],"Thursday":["09:00-17:00"],"Friday":["09:00-17:00"]}',
    },
  ];

  const doctors = [];
  for (const doc of doctorData) {
    const user = await prisma.user.create({
      data: {
        email: doc.email,
        passwordHash,
        role: 'DOCTOR',
        firstName: doc.firstName,
        lastName: doc.lastName,
        phone: doc.phone,
      },
    });

    const doctor = await prisma.doctor.create({
      data: {
        userId: user.id,
        departmentId: doc.depId,
        specialization: doc.specialization,
        schedule: doc.schedule,
      },
    });
    doctors.push({ ...doctor, user });
  }

  console.log('Doctors created.');

  // 5. Create Patients
  const patientData = [
    {
      email: 'patient.jane@medmate.com',
      firstName: 'Jane',
      lastName: 'Austin',
      phone: '+15550401',
      dateOfBirth: new Date('1990-05-12'),
      gender: 'Female',
      bloodType: 'A+',
      allergies: 'Penicillin, Peanuts',
      emergencyName: 'Mark Austin',
      emergencyPhone: '+155504010',
      address: '123 Meadow Lane, Green City',
      medicalHistory: 'Mild asthma since childhood. High blood pressure diagnosed in 2023.',
    },
    {
      email: 'patient.bob@medmate.com',
      firstName: 'Bob',
      lastName: 'Jones',
      phone: '+15550402',
      dateOfBirth: new Date('1985-09-24'),
      gender: 'Male',
      bloodType: 'O-',
      allergies: 'None',
      emergencyName: 'Susan Jones',
      emergencyPhone: '+155504020',
      address: '456 Pine Street, Hill Town',
      medicalHistory: 'Appendectomy in 2018. Occasional chronic lower back pain.',
    },
    {
      email: 'patient.charlie@medmate.com',
      firstName: 'Charlie',
      lastName: 'Brown',
      phone: '+15550403',
      dateOfBirth: new Date('2012-07-14'), // Child patient for pediatrician
      gender: 'Male',
      bloodType: 'B+',
      allergies: 'Dairy',
      emergencyName: 'Sally Brown',
      emergencyPhone: '+155504030',
      address: '789 Elm Road, Riverdale',
      medicalHistory: 'Frequent tonsillitis. Up to date on vaccinations.',
    },
  ];

  const patients = [];
  for (const pat of patientData) {
    const user = await prisma.user.create({
      data: {
        email: pat.email,
        passwordHash,
        role: 'PATIENT',
        firstName: pat.firstName,
        lastName: pat.lastName,
        phone: pat.phone,
      },
    });

    const patient = await prisma.patient.create({
      data: {
        userId: user.id,
        dateOfBirth: pat.dateOfBirth,
        gender: pat.gender,
        bloodType: pat.bloodType,
        allergies: pat.allergies,
        emergencyName: pat.emergencyName,
        emergencyPhone: pat.emergencyPhone,
        address: pat.address,
        medicalHistory: pat.medicalHistory,
      },
    });
    patients.push({ ...patient, user });
  }

  console.log('Patients created.');

  // Helper date utility
  const today = new Date();
  const getRelativeDate = (daysOffset: number, hoursOffset: number = 0) => {
    const date = new Date(today);
    date.setDate(date.getDate() + daysOffset);
    date.setHours(date.getHours() + hoursOffset);
    date.setMinutes(0, 0, 0);
    return date;
  };

  // 6. Create Appointments
  const appointmentData = [
    // Jane with GP (Dr. Emily) - Completed (Past)
    {
      patientId: patients[0].id,
      doctorId: doctors[3].id, // Dr. Emily
      dateTime: getRelativeDate(-5, -2), // 5 days ago
      reason: 'Regular annual health checkup and blood pressure monitoring.',
      status: 'COMPLETED',
      notes: 'Patient feels healthy. Blood pressure was slightly elevated (135/85). Recommended dietary changes.',
    },
    // Jane with Cardiologist (Dr. John) - Confirmed (Future)
    {
      patientId: patients[0].id,
      doctorId: doctors[0].id, // Dr. John
      dateTime: getRelativeDate(2, 2), // 2 days from now at +2 hours
      reason: 'Follow-up consultation regarding mild heart palpitations reported during GP visit.',
      status: 'CONFIRMED',
      notes: 'Please bring recent ECG report if available.',
    },
    // Bob with Orthopedist (Dr. David) - Completed (Past)
    {
      patientId: patients[1].id,
      doctorId: doctors[2].id, // Dr. David
      dateTime: getRelativeDate(-2, 1), // 2 days ago
      reason: 'Severe lower back pain after lifting heavy boxes.',
      status: 'COMPLETED',
      notes: 'Diagnosed lumbar strain. Prescribed muscle relaxants and 1 week of bed rest.',
    },
    // Bob with Orthopedist (Dr. David) - Confirmed (Future)
    {
      patientId: patients[1].id,
      doctorId: doctors[2].id, // Dr. David
      dateTime: getRelativeDate(7, 0), // 7 days from now
      reason: 'Back pain follow-up assessment and review of physical therapy progress.',
      status: 'CONFIRMED',
      notes: null,
    },
    // Charlie with Pediatrician (Dr. Sarah) - Pending (Today)
    {
      patientId: patients[2].id,
      doctorId: doctors[1].id, // Dr. Sarah
      dateTime: getRelativeDate(0, 1), // Today + 1 hour
      reason: 'High fever (102F) and persistent dry cough for the last 2 days.',
      status: 'PENDING',
      notes: 'Mother reports allergy to dairy products.',
    },
  ];

  const appointments = [];
  for (const app of appointmentData) {
    const appointment = await prisma.appointment.create({
      data: {
        patientId: app.patientId,
        doctorId: app.doctorId,
        dateTime: app.dateTime,
        reason: app.reason,
        status: app.status,
        notes: app.notes,
      },
    });
    appointments.push(appointment);
  }

  console.log('Appointments created.');

  // 7. Create Medical Records & Prescriptions & Reports
  // EMR for Jane's GP Visit (5 days ago)
  const record1 = await prisma.medicalRecord.create({
    data: {
      patientId: patients[0].id,
      doctorId: doctors[3].id,
      appointmentId: appointments[0].id,
      diagnosis: 'Stage 1 Hypertension & Seasonal Rhinitis',
      notes: 'Patient complained of occasional morning headaches. Vital signs: BP 138/88 mmHg, HR 72 bpm, Temp 98.6F. Lungs clear, abdomen soft. Prescribed Lisinopril for blood pressure and Cetirizine for allergies.',
      type: 'DIAGNOSIS',
      createdAt: getRelativeDate(-5, -2),
    },
  });

  // Prescriptions for Jane
  await prisma.prescription.create({
    data: {
      medicalRecordId: record1.id,
      patientId: patients[0].id,
      doctorId: doctors[3].id,
      medication: 'Lisinopril 10mg',
      dosage: '1 tablet daily',
      frequency: 'Every morning',
      duration: '30 days',
      notes: 'Take with or without food. Monitor blood pressure weekly.',
      status: 'ACTIVE',
      createdAt: getRelativeDate(-5, -2),
    },
  });
  await prisma.prescription.create({
    data: {
      medicalRecordId: record1.id,
      patientId: patients[0].id,
      doctorId: doctors[3].id,
      medication: 'Cetirizine 10mg',
      dosage: '1 tablet daily',
      frequency: 'Every evening',
      duration: '14 days',
      notes: 'For seasonal allergies. May cause mild drowsiness.',
      status: 'ACTIVE',
      createdAt: getRelativeDate(-5, -2),
    },
  });

  // Mock report for Jane (Blood test)
  await prisma.report.create({
    data: {
      medicalRecordId: record1.id,
      patientId: patients[0].id,
      title: 'Complete Blood Count (CBC) & Lipid Panel',
      type: 'LAB',
      filePath: '/uploads/mock_cbc_report.pdf',
      fileType: 'application/pdf',
      uploadedBy: 'Dr. Emily Watson',
      createdAt: getRelativeDate(-5, -1),
    },
  });

  // EMR for Bob's Orthopedic Visit (2 days ago)
  const record2 = await prisma.medicalRecord.create({
    data: {
      patientId: patients[1].id,
      doctorId: doctors[2].id,
      appointmentId: appointments[2].id,
      diagnosis: 'Acute Lumbar Muscle Strain',
      notes: 'Patient reports sharp pain in lower back after lifting a heavy box. On examination: muscle spasm in bilateral lumbar paraspinal areas, restricted range of motion. No neurological deficits, straight leg raise negative. Prescribed Cyclobenzaprine and Naproxen.',
      type: 'DIAGNOSIS',
      createdAt: getRelativeDate(-2, 1),
    },
  });

  // Prescriptions for Bob
  await prisma.prescription.create({
    data: {
      medicalRecordId: record2.id,
      patientId: patients[1].id,
      doctorId: doctors[2].id,
      medication: 'Cyclobenzaprine 5mg',
      dosage: '1 tablet every 8 hours',
      frequency: 'Three times daily',
      duration: '5 days',
      notes: 'Muscle relaxant. Do not drive or consume alcohol while taking this.',
      status: 'ACTIVE',
      createdAt: getRelativeDate(-2, 1),
    },
  });
  await prisma.prescription.create({
    data: {
      medicalRecordId: record2.id,
      patientId: patients[1].id,
      doctorId: doctors[2].id,
      medication: 'Naproxen 500mg',
      dosage: '1 tablet twice daily',
      frequency: 'Every 12 hours',
      duration: '7 days',
      notes: 'NSAID. Take with food or milk to prevent stomach upset.',
      status: 'ACTIVE',
      createdAt: getRelativeDate(-2, 1),
    },
  });

  // Mock report for Bob (Lumbar Spine X-Ray)
  await prisma.report.create({
    data: {
      medicalRecordId: record2.id,
      patientId: patients[1].id,
      title: 'X-Ray Lumbar Spine (2 Views)',
      type: 'IMAGING',
      filePath: '/uploads/mock_xray_lumbar.pdf',
      fileType: 'application/pdf',
      uploadedBy: 'Dr. David Miller',
      createdAt: getRelativeDate(-2, 2),
    },
  });

  console.log('Medical Records, Prescriptions, and Reports created.');

  // 8. Create Notifications
  await prisma.notification.create({
    data: {
      userId: patients[0].user.id, // Jane
      title: 'New Appointment Scheduled',
      message: 'Your follow-up appointment with Dr. John Doe is confirmed for ' + getRelativeDate(2, 2).toLocaleDateString() + ' at ' + getRelativeDate(2, 2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'APPOINTMENT',
      isRead: false,
    },
  });

  await prisma.notification.create({
    data: {
      userId: patients[0].user.id, // Jane
      title: 'Lab Report Uploaded',
      message: 'Your Complete Blood Count (CBC) report has been uploaded by Dr. Emily Watson.',
      type: 'REPORT',
      isRead: true,
    },
  });

  await prisma.notification.create({
    data: {
      userId: doctors[0].user.id, // Dr. John
      title: 'New Referral Appointment',
      message: 'Patient Jane Austin has been scheduled for a cardiology consultation on ' + getRelativeDate(2, 2).toLocaleDateString(),
      type: 'APPOINTMENT',
      isRead: false,
    },
  });

  await prisma.notification.create({
    data: {
      userId: adminUser.id, // Admin
      title: 'New Patient Registered',
      message: 'Charlie Brown was registered in the system by receptionist Alice Smith.',
      type: 'GENERAL',
      isRead: false,
    },
  });

  console.log('Notifications created.');

  // 9. Create Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'USER_LOGIN',
      details: 'Administrator logged in from IP 192.168.1.50',
      ipAddress: '192.168.1.50',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: receptionistUser1.id,
      action: 'PATIENT_CREATE',
      details: 'Registered new patient Charlie Brown (ID: ' + patients[2].id + ')',
      ipAddress: '192.168.1.55',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: doctors[2].user.id,
      action: 'MEDICAL_RECORD_CREATE',
      details: 'Created diagnosis record and prescriptions for patient Bob Jones',
      ipAddress: '192.168.1.62',
    },
  });

  console.log('Audit logs created.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
