import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login, signup } from '../api/authService';

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const navigate = useNavigate();
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.notice || '');
  const [messageType, setMessageType] = useState('success');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    setMessage('');

    try {
      if (isSignup) {
        // authService posts to /api/auth/signup and saves the returned JWT in localStorage.
        const user = await signup(
          formData.get('fullName').trim(),
          formData.get('email').trim(),
          formData.get('password'),
        );
        navigate('/', { state: { notice: `Account created. You are signed in as ${user.fullName}.` } });
      } else {
        // authService posts to /api/auth/login and updates the shared navbar session.
        const user = await login(formData.get('email').trim(), formData.get('password'));
        navigate('/', { state: { notice: `Welcome back, ${user.fullName}!` } });
      }
    } catch (error) {
      setMessage(error.response?.data?.message || error.message || 'Unable to connect to the server.');
      setMessageType('danger');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container my-auto py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <section className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
            <div className="text-center mb-4">
              <h1 className="fw-bold text-dark auth-title">{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
              <p className="text-muted small">
                {isSignup
                  ? 'Join StudyMatch to personalize your learning experience'
                  : 'Sign in to access your saved study profiles and resources'}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {isSignup && (
                <div className="mb-3">
                  <label htmlFor="fullName" className="form-label fw-semibold text-dark">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><i className="bi bi-person text-muted" aria-hidden="true" /></span>
                    <input className="form-control bg-light border-start-0" id="fullName" name="fullName" placeholder="John Doe" required type="text" />
                  </div>
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="authEmail" className="form-label fw-semibold text-dark">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-muted" aria-hidden="true" /></span>
                  <input className="form-control bg-light border-start-0" id="authEmail" name="email" placeholder="name@example.com" required type="email" />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="authPassword" className="form-label fw-semibold text-dark">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0"><i className="bi bi-lock text-muted" aria-hidden="true" /></span>
                  <input className="form-control bg-light border-start-0" id="authPassword" name="password" placeholder="••••••••" required type="password" />
                </div>
              </div>

              {isSignup ? (
                <div className="form-check mb-4">
                  <input className="form-check-input" id="terms" required type="checkbox" />
                  <label className="form-check-label text-secondary small" htmlFor="terms">
                    I agree to the <a href="#terms">Terms &amp; Conditions</a>
                  </label>
                </div>
              ) : (
                <div className="form-check mb-4">
                  <input className="form-check-input" id="rememberMe" type="checkbox" />
                  <label className="form-check-label text-secondary small" htmlFor="rememberMe">Remember me</label>
                </div>
              )}

              {message && <div className={`alert alert-${messageType} auth-alert rounded-pill text-center py-2 small`} role="status">{message}</div>}
              <button className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm mb-3" disabled={submitting} type="submit">
                {submitting ? 'Please wait...' : isSignup ? 'Register' : 'Sign In'}
              </button>
            </form>

            <div className="text-center border-top pt-3">
              <p className="text-secondary small mb-0">
                {isSignup ? 'Already have an account? ' : "Don't have an account? "}
                <Link className="text-primary fw-bold text-decoration-none" to={isSignup ? '/login' : '/signup'}>
                  {isSignup ? 'Sign In' : 'Sign Up'}
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
