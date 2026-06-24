import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui';

export const Landing: React.FC = () => {
  const { login, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(`/dashboard/${user.role.toLowerCase()}`);
    }
  }, [isAuthenticated, user, navigate]);

  const handleInstantLogin = async (email: string, password: string, roleName: string) => {
    setLoadingRole(roleName);
    try {
      await login(email, password);
      showToast('Instant Log In', `Welcome back! Logged in as ${roleName} using mock credentials.`, 'success');
    } catch (error: any) {
      console.error('Instant login failed:', error);
      showToast('Log In Failed', error.message || 'Unable to establish auth session.', 'error');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="landing-wrapper">
      {/* Inject original CSS styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .landing-wrapper {
          --primary: #0f3ea3;
          --primary-light: #345790;
          --primary-pale: #cdf9ff;
          --secondary: #14af8e;
          --secondary-light: #a7f3d0;
          --accent: #9a95ff;
          --dark: #192332;
          --darker: #0f172a;
          --light: #f8fafc;
          --lighter: #f9fafb;
          --gray: #a1adbe;
          --gray-light: #e2e8f0;
          --white: #ffffff;
          font-family: 'Poppins', sans-serif;
          background-color: var(--lighter);
          color: var(--darker);
          width: 100%;
          min-height: 100vh;
        }

        .landing-wrapper * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        /* Navigation */
        .landing-wrapper header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 5%;
          background-color: var(--white);
          box-shadow: 0 2px 15px rgba(0,0,0,0.05);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .landing-wrapper .logo {
          font-family: 'Playfair Display', serif;
          font-size: 28px;
          font-weight: 600;
          color: var(--primary);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .landing-wrapper .logo i {
          color: var(--secondary);
          font-size: 24px;
        }

        .landing-wrapper nav ul {
          display: flex;
          list-style: none;
          gap: 30px;
        }

        .landing-wrapper nav a {
          text-decoration: none;
          color: var(--dark);
          font-weight: 500;
          transition: all 0.3s;
          position: relative;
        }

        .landing-wrapper nav a:hover {
          color: var(--primary);
        }

        .landing-wrapper .nav-buttons {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .landing-wrapper .btn {
          padding: 10px 22px;
          border-radius: 8px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: none;
          cursor: pointer;
        }

        .landing-wrapper .btn-outline {
          border: 1px solid var(--gray-light);
          color: var(--dark);
          background: transparent;
        }

        .landing-wrapper .btn-outline:hover {
          background-color: var(--primary-pale);
          border-color: var(--primary);
        }

        .landing-wrapper .btn-primary {
          background-color: var(--primary);
          color: white;
          box-shadow: 0 4px 12px rgba(15, 62, 163, 0.25);
        }

        .landing-wrapper .btn-primary:hover {
          background-color: #0c3180;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(15, 62, 163, 0.3);
        }

        .landing-wrapper .btn-secondary {
          background-color: var(--secondary);
          color: white;
          box-shadow: 0 4px 12px rgba(20, 175, 142, 0.25);
        }

        .landing-wrapper .btn-secondary:hover {
          background-color: #0f8f74;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(15, 143, 118, 0.3);
        }

        /* Hero Section */
        .landing-wrapper .hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 120px 5% 80px;
          background: linear-gradient(135deg, var(--primary-pale) 0%, var(--white) 100%);
          position: relative;
          overflow: hidden;
        }

        .landing-wrapper .hero-content {
          position: relative;
          z-index: 1;
          max-width: 900px;
        }

        .landing-wrapper .hero h1 {
          font-family: 'Playfair Display', serif;
          font-size: 60px;
          font-weight: 600;
          margin-bottom: 20px;
          line-height: 1.2;
          color: var(--darker);
        }

        .landing-wrapper .hero p {
          font-size: 20px;
          color: var(--dark);
          max-width: 700px;
          margin: 0 auto 40px;
          font-weight: 400;
        }

        .landing-wrapper .hero-buttons {
          display: flex;
          gap: 15px;
          margin-bottom: 60px;
          justify-content: center;
        }

        /* Role Selection Section */
        .landing-wrapper .role-selection {
          padding: 100px 5%;
          background-color: var(--white);
          text-align: center;
        }

        .landing-wrapper .section-title {
          font-family: 'Playfair Display', serif;
          font-size: 42px;
          margin-bottom: 20px;
          color: var(--darker);
        }

        .landing-wrapper .section-subtitle {
          color: var(--gray);
          max-width: 700px;
          margin: 0 auto 60px;
          font-size: 18px;
        }

        .landing-wrapper .role-cards {
          display: flex;
          justify-content: center;
          gap: 30px;
          max-width: 1000px;
          margin: 0 auto;
        }

        .landing-wrapper .role-card {
          background: var(--white);
          border-radius: 16px;
          padding: 40px;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 5px 25px rgba(0,0,0,0.05);
          transition: all 0.4s ease;
          border: 1px solid var(--gray-light);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .landing-wrapper .role-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          border-color: var(--primary-light);
        }

        .landing-wrapper .role-icon {
          width: 80px;
          height: 80px;
          background-color: var(--primary-pale);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 25px;
          color: var(--primary);
          font-size: 32px;
        }

        .landing-wrapper .role-card h3 {
          font-size: 24px;
          margin-bottom: 15px;
          color: var(--darker);
        }

        .landing-wrapper .role-card p {
          color: var(--gray);
          font-size: 16px;
          margin-bottom: 25px;
          flex-grow: 1;
        }

        .landing-wrapper .role-actions {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        /* Features Section */
        .landing-wrapper .features {
          padding: 100px 5%;
          background-color: var(--lighter);
        }

        .landing-wrapper .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .landing-wrapper .feature-card {
          background-color: var(--white);
          border-radius: 16px;
          padding: 40px 30px;
          box-shadow: 0 5px 25px rgba(0,0,0,0.04);
          transition: all 0.4s ease;
          border: 1px solid var(--gray-light);
        }

        .landing-wrapper .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.08);
          border-color: var(--primary-light);
        }

        .landing-wrapper .feature-icon {
          width: 60px;
          height: 60px;
          background-color: var(--primary-pale);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 25px;
          color: var(--primary);
          font-size: 24px;
        }

        .landing-wrapper .feature-card h3 {
          font-size: 22px;
          margin-bottom: 15px;
          color: var(--darker);
        }

        .landing-wrapper .feature-card p {
          color: var(--gray);
          font-size: 16px;
        }

        /* Testimonials */
        .landing-wrapper .testimonials {
          padding: 100px 5%;
          background-color: var(--white);
          text-align: center;
        }

        .landing-wrapper .testimonial-card {
          background: var(--lighter);
          border-radius: 16px;
          padding: 40px;
          max-width: 800px;
          margin: 0 auto;
          box-shadow: 0 10px 30px rgba(0,0,0,0.05);
        }

        .landing-wrapper .testimonial-text {
          font-size: 20px;
          font-style: italic;
          color: var(--dark);
          margin-bottom: 30px;
          line-height: 1.8;
        }

        .landing-wrapper .testimonial-author {
          font-weight: 600;
          color: var(--darker);
        }

        .landing-wrapper .testimonial-role {
          color: var(--gray);
          font-size: 14px;
        }

        /* CTA Section */
        .landing-wrapper .cta {
          padding: 100px 5%;
          background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
          color: white;
          text-align: center;
        }

        .landing-wrapper .cta h2 {
          font-family: 'Playfair Display', serif;
          font-size: 42px;
          margin-bottom: 20px;
        }

        .landing-wrapper .cta p {
          max-width: 600px;
          margin: 0 auto 40px;
          font-size: 18px;
          opacity: 0.9;
        }

        .landing-wrapper .btn-white {
          background-color: white;
          color: var(--primary);
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }

        .landing-wrapper .btn-white:hover {
          background-color: rgba(255, 255, 255, 0.9);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.15);
        }

        /* Footer */
        .landing-wrapper footer {
          background-color: var(--darker);
          color: white;
          padding: 80px 5% 30px;
        }

        .landing-wrapper .footer-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 40px;
          max-width: 1200px;
          margin: 0 auto 40px;
        }

        .landing-wrapper .footer-logo {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .landing-wrapper .footer-logo i {
          color: var(--secondary);
        }

        .landing-wrapper .footer-about {
          color: var(--gray);
          margin-bottom: 20px;
          font-size: 16px;
        }

        .landing-wrapper .social-links {
          display: flex;
          gap: 15px;
        }

        .landing-wrapper .social-links a {
          color: var(--gray);
          font-size: 18px;
          transition: color 0.3s;
        }

        .landing-wrapper .social-links a:hover {
          color: white;
        }

        .landing-wrapper .footer-column h4 {
          font-size: 18px;
          margin-bottom: 20px;
          color: var(--light);
        }

        .landing-wrapper .footer-column ul {
          list-style: none;
        }

        .landing-wrapper .footer-column li {
          margin-bottom: 12px;
        }

        .landing-wrapper .footer-column a {
          color: var(--gray);
          text-decoration: none;
          transition: color 0.3s;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
        }

        .landing-wrapper .footer-column a:hover {
          color: white;
        }

        .landing-wrapper .footer-bottom {
          text-align: center;
          padding-top: 30px;
          border-top: 1px solid #334155;
          color: var(--gray);
          font-size: 14px;
        }

        @media (max-width: 992px) {
          .landing-wrapper .hero h1 {
            font-size: 48px;
          }
          .landing-wrapper .section-title {
            font-size: 36px;
          }
          .landing-wrapper .role-cards {
            flex-direction: column;
            align-items: center;
          }
        }

        @media (max-width: 768px) {
          .landing-wrapper header {
            flex-direction: column;
            gap: 20px;
            padding: 15px 5%;
          }
          .landing-wrapper nav ul {
            flex-wrap: wrap;
            justify-content: center;
            gap: 15px;
          }
          .landing-wrapper .hero h1 {
            font-size: 36px;
          }
          .landing-wrapper .hero p {
            font-size: 18px;
          }
          .landing-wrapper .hero-buttons {
            flex-direction: column;
            align-items: center;
          }
          .landing-wrapper .btn {
            width: 100%;
            justify-content: center;
          }
          .landing-wrapper .features-grid {
            grid-template-columns: 1fr;
          }
        }
      `}} />

      {/* Navigation Header */}
      <header>
        <div className="logo">
          <i className="fas fa-heartbeat"></i>
          MedMate
        </div>
        <nav>
          <ul>
            <li><a href="#features">Features</a></li>
            <li><a href="#testimonials">Testimonials</a></li>
            <li><a href="#role-selection">Solutions</a></li>
            <li><a href="#about">About</a></li>
          </ul>
        </nav>
        <div className="nav-buttons">
          <button
            onClick={() => handleInstantLogin('admin@medmate.com', 'password123', 'Admin')}
            className="btn btn-outline"
            disabled={!!loadingRole}
          >
            <i className="fas fa-sign-in-alt"></i> Login
          </button>
          <button
            onClick={() => handleInstantLogin('receptionist@medmate.com', 'password123', 'Receptionist')}
            className="btn btn-primary"
            disabled={!!loadingRole}
          >
            <i className="fas fa-user-plus"></i> Sign Up
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>MedMate</h1>
          <p>MedMate revolutionizes medical records management with intuitive design, ironclad security, and seamless collaboration for healthcare providers and patients alike.</p>
          <div className="hero-buttons">
            <button
              onClick={() => handleInstantLogin('patient.jane@medmate.com', 'password123', 'Patient')}
              className="btn btn-primary"
              disabled={!!loadingRole}
            >
              <i className="fas fa-rocket"></i> Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Role Selection Section */}
      <section className="role-selection" id="role-selection">
        <h2 className="section-title">Join MedMate As</h2>
        <p className="section-subtitle">Select your role to experience tailored healthcare solutions</p>
        
        <div className="role-cards">
          {/* Card 1: Patient */}
          <div className="role-card">
            <div className="role-icon">
              <i className="fas fa-user-injured"></i>
            </div>
            <h3>Patient</h3>
            <p>Take control of your health records, appointments, and prescriptions in one secure platform.</p>
            <div className="role-actions">
              <button
                onClick={() => handleInstantLogin('patient.jane@medmate.com', 'password123', 'Patient')}
                className="btn btn-outline"
                disabled={!!loadingRole}
              >
                <i className="fas fa-sign-in-alt"></i> Patient Login
              </button>
              <button
                onClick={() => handleInstantLogin('patient.jane@medmate.com', 'password123', 'Patient')}
                className="btn btn-primary"
                disabled={!!loadingRole}
              >
                <i className="fas fa-user-plus"></i> Patient Sign Up
              </button>
            </div>
          </div>
          
          {/* Card 2: Healthcare Provider */}
          <div className="role-card">
            <div className="role-icon">
              <i className="fas fa-user-md"></i>
            </div>
            <h3>Healthcare Provider</h3>
            <p>Streamline your practice with powerful tools for patient management and medical records.</p>
            <div className="role-actions">
              <button
                onClick={() => handleInstantLogin('doctor.john@medmate.com', 'password123', 'Doctor')}
                className="btn btn-outline"
                disabled={!!loadingRole}
              >
                <i className="fas fa-sign-in-alt"></i> Doctor Login
              </button>
              <button
                onClick={() => handleInstantLogin('doctor.john@medmate.com', 'password123', 'Doctor')}
                className="btn btn-primary"
                disabled={!!loadingRole}
              >
                <i className="fas fa-user-plus"></i> Doctor Sign Up
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <h2 className="section-title">Designed for Healthcare Excellence</h2>
        <p className="section-subtitle">Everything you need to manage patient records efficiently while focusing on what matters most - patient care.</p>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-file-medical"></i>
            </div>
            <h3>Comprehensive Records</h3>
            <p>Secure, organized patient records with instant access. HIPAA compliant storage for all medical history, lab results, and imaging.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-prescription-bottle-alt"></i>
            </div>
            <h3>Smart Prescriptions</h3>
            <p>Digital prescriptions with pharmacy integration and allergy alerts. Track medication history and automate refill requests.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-calendar-check"></i>
            </div>
            <h3>Appointment Management</h3>
            <p>Automated scheduling with reminders and waitlist management. Syncs with provider calendars and sends patient notifications.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-video"></i>
            </div>
            <h3>Integrated Telehealth</h3>
            <p>Built-in video consultations with secure messaging and screen sharing. Connect with patients remotely when needed.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-file-invoice-dollar"></i>
            </div>
            <h3>Billing & Insurance</h3>
            <p>Streamlined billing with insurance verification and electronic claims submission. Reduce administrative overhead and errors.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <h3>Analytics</h3>
            <p>Visualize metrics and patient trends with customizable dashboards. Make data-driven decisions for your practice.</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials" id="testimonials">
        <h2 className="section-title">Trusted by Healthcare Professionals</h2>
        <p className="section-subtitle">Join thousands of providers who transformed their practice with MedMate</p>
        
        <div className="testimonial-card">
          <p className="testimonial-text">"MedMate has reduced our administrative workload by 60% while improving patient satisfaction scores. The intuitive interface means our staff needed minimal training to get up and running."</p>
          <div className="testimonial-author">Dr. Sarah Chen</div>
          <div className="testimonial-role">Family Medicine Specialist, Boston Medical Group</div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <h2>Ready to Transform Your Healthcare Experience?</h2>
        <p>Join the healthcare revolution with MedMate's modern, secure, and intuitive medical records platform.</p>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          <button
            onClick={() => handleInstantLogin('patient.jane@medmate.com', 'password123', 'Patient')}
            className="btn btn-white"
            disabled={!!loadingRole}
          >
            <i className="fas fa-user-injured"></i> Sign Up as Patient
          </button>
          <button
            onClick={() => handleInstantLogin('doctor.john@medmate.com', 'password123', 'Doctor')}
            className="btn btn-white"
            disabled={!!loadingRole}
          >
            <i className="fas fa-user-md"></i> Sign Up as Provider
          </button>
        </div>
      </section>

      {/* Footer Section */}
      <footer id="about">
        <div className="footer-grid">
          <div className="footer-column">
            <div className="footer-logo">
              <i className="fas fa-heartbeat"></i>
              MedMate
            </div>
            <p className="footer-about">Modernizing healthcare through intuitive technology.</p>
            <div className="social-links">
              <a href="#"><i className="fab fa-twitter"></i></a>
              <a href="#"><i className="fab fa-linkedin-in"></i></a>
              <a href="#"><i className="fab fa-facebook-f"></i></a>
              <a href="#"><i className="fab fa-instagram"></i></a>
            </div>
          </div>
          <div className="footer-column">
            <h4>Product</h4>
            <ul>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Features</a></li>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Updates</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Resources</h4>
            <ul>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Help Center</a></li>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Webinars</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Company</h4>
            <ul>
              <li><a href="#"><i className="fas fa-chevron-right"></i> About</a></li>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Contact</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Legal</h4>
            <ul>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Privacy Policy</a></li>
              <li><a href="#"><i className="fas fa-chevron-right"></i> Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 MedMate. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
export default Landing;
