const http = require('http');

const PORT = process.env.PORT || 5001;
const HOST = 'localhost';

const request = (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const options = {
      hostname: HOST,
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let rawData = '';
      res.on('data', (chunk) => { rawData += chunk; });
      res.on('end', () => {
        try {
          const parsedData = rawData ? JSON.parse(rawData) : null;
          resolve({ status: res.statusCode, data: parsedData });
        } catch (e) {
          resolve({ status: res.statusCode, data: rawData });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(data);
    }
    req.end();
  });
};

async function runTests() {
  console.log('===================================================');
  console.log('      MEDMATE API INTEGRATION VERIFICATION         ');
  console.log('===================================================');

  let adminToken = null;
  let doctorToken = null;
  let patientId = null;

  try {
    // 1. Health check
    console.log('\n[TEST 1] Testing Health Endpoint...');
    const health = await request('GET', '/api/health');
    if (health.status === 200 && health.data.status === 'OK') {
      console.log('✅ Health check passed.');
    } else {
      throw new Error(`Health check failed: Status ${health.status}`);
    }

    // 2. Admin Authentication
    console.log('\n[TEST 2] Testing Admin Authentication...');
    const authAdmin = await request('POST', '/api/auth/login', {
      email: 'admin@medmate.com',
      password: 'password123'
    });

    if (authAdmin.status === 200 && authAdmin.data.token) {
      adminToken = authAdmin.data.token;
      console.log('✅ Admin login successful. Token issued.');
    } else {
      throw new Error(`Admin login failed: ${JSON.stringify(authAdmin.data)}`);
    }

    // 3. Admin Accessing Analytics (Enforcing role permission)
    console.log('\n[TEST 3] Testing Role Access Authorization (Admin accessing Analytics)...');
    const analytics = await request('GET', '/api/analytics', null, adminToken);
    if (analytics.status === 200 && analytics.data.metrics) {
      console.log('✅ Admin successfully fetched analytics metrics.');
      console.log(`   - Patients Count: ${analytics.data.metrics.totalPatients}`);
      console.log(`   - Doctors Count: ${analytics.data.metrics.totalDoctors}`);
    } else {
      throw new Error(`Admin failed to fetch analytics: Status ${analytics.status}`);
    }

    // 4. Admin fetching patient list
    console.log('\n[TEST 4] Testing Patient Smart Search...');
    const patients = await request('GET', '/api/patients', null, adminToken);
    if (patients.status === 200 && patients.data.patients && patients.data.patients.length > 0) {
      patientId = patients.data.patients[0].id;
      console.log(`✅ Fetched patients. Patient ID found: ${patientId}`);
    } else {
      throw new Error(`Failed to fetch patients list: Status ${patients.status}`);
    }

    // 5. Doctor Authentication
    console.log('\n[TEST 5] Testing Doctor Authentication...');
    const authDoctor = await request('POST', '/api/auth/login', {
      email: 'doctor.john@medmate.com',
      password: 'password123'
    });

    if (authDoctor.status === 200 && authDoctor.data.token) {
      doctorToken = authDoctor.data.token;
      console.log('✅ Doctor login successful.');
    } else {
      throw new Error(`Doctor login failed: Status ${authDoctor.status}`);
    }

    // 6. Doctor Write Clinical Diagnosis (EMR)
    console.log('\n[TEST 6] Testing Doctor EMR Operations...');
    const record = await request('POST', '/api/medical-records', {
      patientId: patientId,
      diagnosis: 'Mild Fatigue',
      notes: 'Patient advised to rest and take vitamin supplements.',
      type: 'DIAGNOSIS'
    }, doctorToken);

    if (record.status === 201 && record.data.record) {
      console.log('✅ Doctor successfully created medical record entry.');
    } else {
      throw new Error(`Doctor EMR write failed: Status ${record.status} - ${JSON.stringify(record.data)}`);
    }

    // 7. Security: Verify Role Protection (Doctor blocked from Analytics)
    console.log('\n[TEST 7] Testing Security Guarding (Doctor attempting Admin endpoint)...');
    const unauthorizedTry = await request('GET', '/api/analytics', null, doctorToken);
    if (unauthorizedTry.status === 403) {
      console.log('✅ Role-based access block passed. Doctor successfully blocked from Admin analytics (403 Forbidden).');
    } else {
      throw new Error(`Security breach: Doctor was allowed to load analytics or returned status ${unauthorizedTry.status}`);
    }

    console.log('\n===================================================');
    console.log('      🎉 ALL API INTEGRATION TESTS PASSED 🎉       ');
    console.log('===================================================');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ INTEGRATION VERIFICATION TEST FAILED:');
    console.error(error.message || error);
    process.exit(1);
  }
}

// Start tests (Wait 1.5s for server startup check)
setTimeout(runTests, 1500);
