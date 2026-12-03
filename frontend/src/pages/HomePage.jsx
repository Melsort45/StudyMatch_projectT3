import { Link, useLocation } from 'react-router-dom';

const techniques = [
  {
    title: 'Active Recall',
    icon: 'bi-lightning-charge-fill',
    color: 'info',
    description: 'Test your memory actively instead of passively reading notes. Build stronger mental pathways and improve long-term retention.',
  },
  {
    title: 'Pomodoro Technique',
    icon: 'bi-clock-history',
    color: 'success',
    description: 'Break work into focused 25-minute intervals separated by short breaks. Perfect for managing fatigue and staying focused.',
  },
  {
    title: 'Spaced Repetition',
    icon: 'bi-calendar-range',
    color: 'warning',
    description: 'Review information at increasing intervals over time to systematically prevent forgetting exam material.',
  },
  {
    title: 'Concept Mapping',
    icon: 'bi-diagram-3',
    color: 'danger',
    description: 'Organize complex ideas visually using charts and diagrams. Ideal for visual learners and structured thinkers.',
  },
];

export default function HomePage() {
  const { state } = useLocation();

  return (
    <main>
      {/* Notice is passed by navigation after signup or login. */}
      {state?.notice && (
        <div className="container pt-3">
          <div className="alert alert-success mb-0" role="status">{state.notice}</div>
        </div>
      )}
      <header
        className="hero-section text-white py-5 d-flex align-items-center position-relative"
        style={{
          background: "linear-gradient(180deg, transparent 80%, #131b3e 100%), linear-gradient(135deg, rgba(19, 27, 62, 0.88) 0%, rgba(47, 111, 179, 0.70) 100%), url('https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1600&auto=format&fit=crop') center/cover no-repeat",
          minHeight: 'calc(100vh - 80px)',
        }}
      >
        <div className="container py-5 my-3 position-relative z-1">
          <div className="row align-items-center">
            <div className="col-12 col-lg-8 text-lg-start">
              <h1 className="display-3 fw-bold mb-3 text-white">Fall into smart learning</h1>
              <p className="fs-5 mb-4 text-light">
                Discover personalized study strategies tailored to your concentration, routines, and goals. Stop struggling with one-size-fits-all methods.
              </p>
              <div className="d-flex flex-column flex-sm-row justify-content-center justify-content-lg-start gap-3">
                <Link className="btn btn-light text-primary btn-lg px-5 py-3 fw-bold rounded-pill shadow-lg" to="/test">
                  Take the Test Now
                </Link>
                <Link className="btn btn-outline-light btn-lg px-4 py-3 fw-bold rounded-pill" to="/profiles">
                  Explore Profiles
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="container my-5 py-4">
        <div className="text-center mb-5">
          <h2 className="display-5 fw-bold text-white mb-3">Our Learning Hub</h2>
          <p className="fs-5 section-subtitle">Explore popular evidence-based study techniques recommended by StudyMatch.</p>
          <Link className="btn btn-primary rounded-pill px-4 py-2 mt-2 fw-semibold" to="/test">
            Discover Your Method
          </Link>
        </div>
        <div className="row g-4">
          {techniques.map(({ title, icon, color, description }) => (
            <div className="col-12 col-md-6" key={title}>
              <article className="card h-100 border-0 shadow-sm rounded-4 p-3 bg-white">
                <div className="card-body text-center d-flex flex-column align-items-center">
                  <div className={`rounded-circle bg-${color} bg-opacity-10 p-3 mb-3 d-flex align-items-center justify-content-center technique-icon`}>
                    <i className={`bi ${icon} fs-2 text-${color}`} aria-hidden="true" />
                  </div>
                  <h3 className="card-title fw-bold text-dark mb-3">{title}</h3>
                  <p className="card-text text-secondary mb-4">{description}</p>
                  <Link className="btn btn-outline-primary rounded-pill px-4 mt-auto fw-bold" to="/resources">
                    Learn More
                  </Link>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
