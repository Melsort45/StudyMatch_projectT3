import { Link } from 'react-router-dom';
import { PageHeader } from '../components/SiteLayout';

// Static profile catalog rendered by ProfilesPage; no API request is required.
const profiles = [
  {
    title: 'The Active Learner',
    subtitle: 'Active Learning Approach',
    icon: 'bi-lightning-charge-fill',
    color: 'info',
    description: 'You learn best by interacting with content. You get bored with passive reading and need to debate, explain out loud, teach concepts to others, or test yourself immediately to retain them.',
    strengths: 'Great retention capacity through verbal practice, excellent for teamwork and fast critical thinking.',
    strategies: [
      'Feynman Technique: explaining the topic as if teaching it to a beginner.',
      'Study groups and debates on exam topics.',
      'Use of flashcards and constant self-assessments.',
    ],
    risk: 'Jumping into practice without establishing necessary theoretical foundations.',
  },
  {
    title: 'The Visual Organizer',
    subtitle: 'Visual Learning Approach',
    icon: 'bi-diagram-3-fill',
    color: 'primary',
    description: 'Your mind works through images, diagrams, colors, and spatial connections. You prefer to see the global structure of a topic before diving into specific details.',
    strengths: 'Excellent capacity to synthesize complex information, identify patterns, and remember data locations in your notes.',
    strategies: [
      'Creation of mind maps, concept maps, and flowcharts.',
      'Strategic use of color to categorize information hierarchies.',
      'Converting long texts into infographics or logical schemes.',
    ],
    risk: 'Spending too much time designing the perfect diagram instead of studying the content.',
  },
  {
    title: 'The Practice-Oriented Student',
    subtitle: 'Practical Learning Approach',
    icon: 'bi-tools',
    color: 'success',
    description: 'You learn by doing. You need to see real-world applications, solve practical exercises, face simulations, or build projects for theory to make sense.',
    strengths: 'Great problem-solving skills, quick adaptation to real scenarios, and excellent handling of applied logic.',
    strategies: [
      'Solving past practice exams from the first day of study.',
      'Focusing on labs, case studies, and direct application exercises.',
      'Relating abstract concepts to real-life situations or personal projects.',
    ],
    risk: 'Getting frustrated or ignoring fundamental theory when practical exercises become too complex.',
  },
  {
    title: 'The Structured Planner',
    subtitle: 'Structured Learning Approach',
    icon: 'bi-calendar-check-fill',
    color: 'warning',
    description: 'Your greatest ally is order. You feel in control when you break material into small goals, schedule reviews in advance, and follow a systematic step-by-step method.',
    strengths: 'Constant discipline, excellent time management, zero room for last-minute surprises, and low stress levels regarding deadlines.',
    strategies: [
      'Creating study calendars broken down by weeks and days.',
      'Using checklists and time-blocking methods (like Pomodoro).',
      'Establishing fixed study routines in an organized space.',
    ],
    risk: "Becoming so rigid with the plan that it's hard to adapt when unexpected events happen.",
  },
];

export default function ProfilesPage() {
  return (
    <>
      <PageHeader badge="Academic Profiles" icon="bi-people-fill" title="Learning Profiles Overview">
        Read through each profile to understand strengths, key strategies, and common risks.
      </PageHeader>
      <main className="container my-5 flex-grow-1">
        <div className="mb-5 border-start border-primary border-4 ps-3">
          <span className="text-primary fw-bold text-uppercase small d-block mb-1">
            <i className="bi bi-lightbulb-fill me-1" aria-hidden="true" /> Quick Guide
          </span>
          <h2 className="fw-bold text-white mb-2 fs-3">Discover the different learning profiles!</h2>
          <p className="text-white fs-6 mb-0 profile-intro">
            Understand the different methodologies of processing information. This section breaks down specific academic strengths, targeted study habits,
            and risk factors associated with each learning style, reminding you that these profiles are flexible tools meant to expand your academic toolkit, not define your limits.
          </p>
        </div>
        <div className="row g-4">
          {profiles.map(({ title, subtitle, icon, color, description, strengths, strategies, risk }) => (
            <div className="col-12 col-md-6" key={title}>
              <article className="card h-100 border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex align-items-center mb-3">
                    <div className={`rounded-circle bg-${color} bg-opacity-10 p-3 me-3 d-flex align-items-center justify-content-center profile-icon`}>
                      <i className={`bi ${icon} fs-3 text-${color}`} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="card-title fw-bold text-dark m-0 fs-4">{title}</h3>
                      <span className="text-muted small">{subtitle}</span>
                    </div>
                  </div>
                  <p className="card-text text-secondary mb-3">{description}</p>
                  <div className="mb-3">
                    <span className="fw-bold small text-dark">
                      <i className="bi bi-star-fill text-warning me-1" aria-hidden="true" /> Strengths:
                    </span>
                    <p className="small text-secondary mb-2">{strengths}</p>
                  </div>
                  <div className="bg-light p-3 rounded-3 mb-3">
                    <h4 className="fw-bold mb-2 text-dark profile-strategy-title">
                      <i className="bi bi-check-circle-fill text-success me-2" aria-hidden="true" /> Key Strategies:
                    </h4>
                    <ul className="small text-secondary mb-0 ps-3">
                      {strategies.map((strategy) => <li className="mb-1" key={strategy}>{strategy}</li>)}
                    </ul>
                  </div>
                  <div className="mt-auto pt-2 text-muted small border-top">
                    <strong><i className="bi bi-exclamation-triangle text-warning me-1" aria-hidden="true" /> Common Risk:</strong> {risk}
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
        <div className="text-center mt-5">
          <Link className="btn btn-primary rounded-pill px-4 py-2 fw-semibold" to="/test">Find your study method</Link>
        </div>
      </main>
    </>
  );
}
