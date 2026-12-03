import { useCallback, useEffect, useState } from 'react';
import { searchVideos } from '../api/youtubeService';
import { PageHeader } from '../components/SiteLayout';

const methodologies = [
  {
    title: 'Active Recall',
    icon: 'bi-lightning-charge-fill',
    color: 'info',
    bestFor: 'Exam preparation & long-term memory',
    description: 'Test your memory actively instead of passively reading notes. Building stronger mental pathways improves retention significantly compared to simple re-reading.',
    steps: [
      'Close your book after reading a section and write down everything you remember.',
      'Create digital or paper flashcards with questions on one side and answers on the other.',
      'Teach the concept to a friend or out loud without looking at your notes.',
    ],
  },
  {
    title: 'Pomodoro Technique',
    icon: 'bi-clock-history',
    color: 'success',
    bestFor: 'Productivity, focus & preventing fatigue',
    description: 'Break work into focused 25-minute intervals separated by short 5-minute breaks. Perfect for managing mental fatigue and maintaining high concentration levels.',
    steps: [
      'Choose a single task and set a timer for 25 minutes.',
      'Work with 100% focus until the timer rings, then take a 5-minute break.',
      'After completing 4 cycles (Pomodoros), take a longer 15–30 minute break.',
    ],
  },
  {
    title: 'Spaced Repetition',
    icon: 'bi-calendar-event-fill',
    color: 'warning',
    bestFor: 'Overcoming the forgetting curve',
    description: 'Review information at systematically increasing intervals over time. This fights the natural forgetting curve and seals concepts into long-term memory.',
    steps: [
      'Review new information 1 day after learning it.',
      'Review it again after 3 days, 1 week, and 1 month.',
      'Use tools like Anki or Quizlet to automate interval scheduling.',
    ],
  },
  {
    title: 'Concept Mapping',
    icon: 'bi-diagram-3-fill',
    color: 'danger',
    bestFor: 'Visual learners & complex topics',
    description: 'Organize complex ideas visually using charts, branches, and diagrams. Ideal for visual thinkers looking to connect multiple concepts together.',
    steps: [
      'Write the central main idea in the middle of a blank page.',
      'Draw sub-branches for key subtopics and supporting details.',
      'Use colors, arrows, and short keywords to illustrate connections.',
    ],
  },
];

function getVideoId(video) {
  // YouTube search results use id.videoId; this fallback also supports direct video-shaped objects.
  return video.id?.videoId || video.id;
}

function VideoCard({ video }) {
  const videoId = getVideoId(video);
  const title = video.snippet?.title || 'Study video';
  const channelTitle = video.snippet?.channelTitle || 'YouTube';
  const description = video.snippet?.description || 'No description available.';

  if (!videoId) return null;

  return (
    <div className="col-12 col-md-6 col-lg-4">
      <article className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="ratio ratio-16x9">
          <iframe
            // privacy-enhanced YouTube player; videoId is URL-encoded for safe iframe routing.
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`}
            title={title}
          />
        </div>
        <div className="card-body p-4 d-flex flex-column">
          <span className="badge bg-primary bg-opacity-10 text-primary w-auto me-auto mb-2 px-3 py-2 rounded-pill">YouTube Resource</span>
          <h3 className="card-title fw-bold fs-6">{title}</h3>
          <p className="card-text small text-muted flex-grow-1">{description.length > 150 ? `${description.slice(0, 150)}...` : description}</p>
          <div className="d-flex align-items-center justify-content-between mt-3 pt-3 border-top">
            <small className="card-meta text-truncate col-7"><i className="bi bi-person me-1" aria-hidden="true" />{channelTitle}</small>
            <a
              className="btn btn-sm btn-outline-danger rounded-pill px-3"
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`}
              rel="noreferrer"
              target="_blank"
            >
              <i className="bi bi-play-fill" aria-hidden="true" /> Watch
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function ResourcesPage() {
  const [query, setQuery] = useState('');
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const defaultQuery = 'best study techniques for students';

  const runSearch = useCallback(async (searchTerm) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setError('');
    setQuery(searchTerm);
    try {
      // youtubeService forwards this term to the server, so YOUTUBE_API_KEY stays out of React.
      const results = await searchVideos(searchTerm.trim());
      setVideos(results || []);
    } catch (requestError) {
      setVideos([]);
      setError(requestError.response?.data?.message || requestError.message || 'Could not load videos. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    searchVideos(defaultQuery)
      .then((results) => {
        if (active) {
          setQuery(defaultQuery);
          setVideos(results || []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || requestError.message || 'Could not load videos. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    runSearch(query);
  }

  return (
    <>
      <PageHeader badge="Academic Hub" icon="bi-journal-richtext" title="Study Resource Center">
        Explore video tutorials, study guides, and interactive tools designed to boost your academic performance.
      </PageHeader>
      <main className="container my-5 flex-grow-1">
        <form className="row justify-content-center mb-5" onSubmit={handleSearch}>
          <div className="col-12 col-md-8 col-lg-6">
            <label className="visually-hidden" htmlFor="searchInput">Search study videos or topics</label>
            <div className="input-group input-group-lg shadow-sm rounded-pill overflow-hidden">
              <span className="input-group-text bg-white border-0 ps-4"><i className="bi bi-search text-primary" aria-hidden="true" /></span>
              <input
                className="form-control border-0 py-3"
                id="searchInput"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search study videos or topics..."
                type="search"
                value={query}
              />
              <button className="btn btn-primary px-4 fw-bold" disabled={loading} type="submit">Search</button>
            </div>
          </div>
        </form>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
          <h2 className="fw-bold text-white m-0"><i className="bi bi-youtube text-danger me-2" aria-hidden="true" />Recommended Video Guides</h2>
          <span className="badge bg-danger rounded-pill px-3 py-2">Using YouTube&apos;s API</span>
        </div>
        <div className="row g-4 mb-5" aria-live="polite">
          {loading && (
            <div className="col-12 text-center py-5">
              <div className="spinner-border text-light" role="status"><span className="visually-hidden">Loading...</span></div>
              <p className="text-white mt-2">Searching study videos...</p>
            </div>
          )}
          {!loading && error && <div className="col-12"><div className="alert alert-danger" role="alert">{error}</div></div>}
          {!loading && !error && videos.length === 0 && <div className="col-12 text-center py-5"><p className="text-white fs-5">No videos found. Try another search!</p></div>}
          {!loading && !error && videos.map((video) => <VideoCard key={getVideoId(video)} video={video} />)}
        </div>

        <div className="pt-4 mb-4 border-top border-secondary">
          <h2 className="fw-bold text-white mb-2"><i className="bi bi-lightbulb text-warning me-2" aria-hidden="true" />In-Depth Study Methodologies</h2>
          <p className="section-subtitle fs-5">Learn how each technique works and how to apply it effectively in your daily routines.</p>
        </div>
        <div className="row g-4">
          {methodologies.map(({ title, icon, color, bestFor, description, steps }) => (
            <div className="col-12 col-lg-6" key={title}>
              <article className="card h-100 border-0 shadow-sm rounded-4 p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className={`bg-${color} bg-opacity-10 text-${color} p-3 rounded-circle me-3`}>
                    <i className={`bi ${icon} fs-2`} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="fw-bold m-0 fs-4">{title}</h3>
                    <span className="card-sublabel small">Best for: {bestFor}</span>
                  </div>
                </div>
                <p className="card-text mb-3">{description}</p>
                <div className="inner-box p-3 rounded-3 mb-3">
                  <h4 className="fw-bold mb-2 inner-box-title methodology-steps-title">
                    <i className="bi bi-check-circle-fill text-success me-2" aria-hidden="true" /> How to Practice It:
                  </h4>
                  <ul className="inner-box-list small mb-0 ps-3">
                    {steps.map((step) => <li className="mb-1" key={step}>{step}</li>)}
                  </ul>
                </div>
              </article>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
