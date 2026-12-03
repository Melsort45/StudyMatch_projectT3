import { useCallback, useEffect, useRef, useState } from 'react';
import { PageHeader } from '../components/SiteLayout';
import { getQuestions, submitQuiz } from '../api/testService';

async function fetchQuizData() {
  const data = await getQuestions();
  if (!data.success || !Array.isArray(data.questions) || !data.questions.length) {
    throw new Error(data.message || 'The assessment is not available right now.');
  }
  return data;
}

function createAnswers(questions) {
  return questions.map((question) => {
    // Initial values mirror the response shapes expected by testController.submitQuiz.
    if (question.type === 'choice') return { choice: null };
    if (question.type === 'order') return { order: question.answers.map(([method]) => method) };
    return { method: question.method, agreement: 50 };
  });
}

export default function TestPage() {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showValidation, setShowValidation] = useState(false);
  const draggedIndex = useRef(null);

  const loadQuiz = useCallback(async () => {
    try {
      const data = await fetchQuizData();
      setError('');
      setQuiz(data);
      setAnswers(createAnswers(data.questions));
      setQuestionIndex(0);
      setResult(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to load the assessment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    // Ignore late responses if the component unmounted while the API request was running.
    fetchQuizData()
      .then((data) => {
        if (active) {
          setQuiz(data);
          setAnswers(createAnswers(data.questions));
          setQuestionIndex(0);
          setResult(null);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Unable to load the assessment.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const question = quiz?.questions[questionIndex];
  const response = answers[questionIndex];
  const progress = quiz ? Math.round(((questionIndex + 1) / quiz.questions.length) * 100) : 0;

  function updateAnswer(updatedAnswer) {
    // Replace only the answer at the active question, preserving earlier quiz choices.
    setAnswers((current) => current.map((answer, index) => (
      index === questionIndex ? { ...answer, ...updatedAnswer } : answer
    )));
    setShowValidation(false);
  }

  function moveOption(fromIndex, toIndex) {
    if (!response || fromIndex === toIndex) return;
    // The ranking is shared with the backend, which converts this order into weighted scores.
    const order = [...response.order];
    const [item] = order.splice(fromIndex, 1);
    order.splice(toIndex, 0, item);
    updateAnswer({ order });
    draggedIndex.current = null;
  }

  async function goNext() {
    if (question.type === 'choice' && !response.choice) {
      setShowValidation(true);
      return;
    }
    if (questionIndex < quiz.questions.length - 1) {
      setQuestionIndex((index) => index + 1);
      setShowValidation(false);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      // testService sends this array to /api/test/submit; a valid token saves the returned result.
      const submittedResult = await submitQuiz(answers);
      setResult(submittedResult);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to calculate your results. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function retakeQuiz() {
    // Reset both answer state and question position; the saved API result is intentionally cleared.
    setAnswers(createAnswers(quiz.questions));
    setQuestionIndex(0);
    setResult(null);
    setError('');
    setShowValidation(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function retryLoading() {
    setLoading(true);
    setError('');
    void loadQuiz();
  }

  return (
    <>
      <PageHeader badge="Personalized learning" icon="bi-ui-checks" title="Find the study method that connects with you">
        Answer 15 questions. Your responses help StudyMatch turn your habits into personalized study recommendations.
      </PageHeader>
      <main className="container test-main flex-grow-1">
        {loading && <div className="quiz-shell mx-auto text-center" role="status">Loading your assessment...</div>}

        {!loading && error && !quiz && (
          <section className="quiz-shell mx-auto" role="alert">
            <p className="validation-message">{error}</p>
            <button className="next-button mt-3" onClick={retryLoading} type="button">Try again</button>
          </section>
        )}

        {!loading && quiz && !result && question && response && (
          <section className="quiz-shell mx-auto" aria-labelledby="questionTitle">
            <div className="question-progress">
              <span>Question {questionIndex + 1} of {quiz.questions.length}</span>
              <span>{progress}%</span>
            </div>
            <div className="progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
            <p className="question-help">
              {question.type === 'choice' && 'Choose the option that best matches your habits.'}
              {question.type === 'order' && 'Move the options into the order that best matches your habits.'}
              {question.type === 'scale' && 'Choose the percentage that matches your habit.'}
            </p>
            <h2 className="question-title" id="questionTitle" tabIndex="-1">{question.text}</h2>

            {question.type === 'choice' && (
              <div className="answer-options" role="radiogroup" aria-labelledby="questionTitle">
                {question.answers.map(([method, label], index) => (
                  <label className={`answer-option${response.choice === method ? ' selected' : ''}`} key={method}>
                    <input
                      checked={response.choice === method}
                      name={`answer-${question.id}`}
                      onChange={() => updateAnswer({ choice: method })}
                      type="radio"
                      value={method}
                    />
                    <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                    <span className="answer-label">{label}</span>
                  </label>
                ))}
              </div>
            )}

            {question.type === 'order' && (
              <div className="answer-options" aria-label="Rank study preferences">
                {response.order.map((method, index) => {
                  const label = question.answers.find(([option]) => option === method)?.[1] || method;
                  return (
                    <div
                      className="answer-option order-option"
                      draggable
                      key={method}
                      onDragOver={(event) => event.preventDefault()}
                      onDragStart={() => { draggedIndex.current = index; }}
                      onDrop={(event) => {
                        event.preventDefault();
                        if (draggedIndex.current !== null) moveOption(draggedIndex.current, index);
                      }}
                    >
                      <span className="answer-letter">{index + 1}</span>
                      <span className="answer-label">{label}</span>
                      <span className="move-buttons">
                        <button
                          aria-label={`Move ${label} up`}
                          className="move-option"
                          disabled={index === 0}
                          onClick={() => moveOption(index, index - 1)}
                          type="button"
                        >
                          <i className="bi bi-chevron-up" aria-hidden="true" />
                        </button>
                        <button
                          aria-label={`Move ${label} down`}
                          className="move-option"
                          disabled={index === response.order.length - 1}
                          onClick={() => moveOption(index, index + 1)}
                          type="button"
                        >
                          <i className="bi bi-chevron-down" aria-hidden="true" />
                        </button>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {question.type === 'scale' && (
              <>
                <div className="scale-method">
                  <i className={`bi ${quiz.methods[question.method]?.icon || 'bi-journal-check'}`} aria-hidden="true" />
                  <span>{quiz.methods[question.method]?.name || question.method}</span>
                </div>
                <div className="agreement-control">
                  <label htmlFor="agreementRange">How strongly does this match your habits?</label>
                  <input
                    id="agreementRange"
                    max="100"
                    min="0"
                    onChange={(event) => updateAnswer({ agreement: Number(event.target.value) })}
                    step="5"
                    type="range"
                    value={response.agreement}
                  />
                  <output className="agreement-value" htmlFor="agreementRange">{response.agreement}%</output>
                  <div className="agreement-labels"><span>Not at all</span><span>Completely</span></div>
                </div>
              </>
            )}

            {showValidation && <p className="validation-message" role="alert">Please choose an answer to continue.</p>}
            {error && <p className="validation-message" role="alert">{error}</p>}
            <div className="quiz-navigation">
              <button
                className="next-button back-button"
                disabled={questionIndex === 0 || submitting}
                onClick={() => { setQuestionIndex((index) => index - 1); setShowValidation(false); }}
                type="button"
              >
                Back
              </button>
              <button className="next-button" disabled={submitting} onClick={goNext} type="button">
                {submitting ? 'Calculating...' : questionIndex === quiz.questions.length - 1 ? 'See my result' : 'Next'}
                {!submitting && <i className="bi bi-arrow-right ms-2" aria-hidden="true" />}
              </button>
            </div>
          </section>
        )}

        {!loading && quiz && result && (
          <section className="quiz-shell result-panel mx-auto" aria-labelledby="resultHeading">
            <p className="text-uppercase small fw-bold text-primary">Your study match</p>
            <h2 id="resultHeading">Your recommended study method</h2>
            <h3 className="result-title">{quiz.methods[result.winner]?.name || result.winner}</h3>
            <p>{quiz.methods[result.winner]?.description}</p>
            <p className="result-score">{result.matchPercentage}% match</p>
            <div
              className="progress result-progress"
              role="progressbar"
              aria-label="Recommendation match score"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={result.matchPercentage}
            >
              <div className="progress-bar" style={{ width: `${result.matchPercentage}%` }} />
            </div>
            <h3 className="breakdown-title">Your results</h3>
            <div className="result-breakdown">
              {Object.entries(result.scores)
                .sort(([, scoreA], [, scoreB]) => scoreB - scoreA)
                .map(([method, score]) => (
                  <div className="breakdown-row" key={method}>
                    <span><i className={`bi ${quiz.methods[method]?.icon || ''} me-2`} aria-hidden="true" />{quiz.methods[method]?.name || method}</span>
                    <strong>{score.toFixed(1)} points</strong>
                  </div>
                ))}
            </div>
            <p className="save-message" role="status">
              {result.id ? 'Your result has been saved to your account.' : 'Sign in to save your results to your account.'}
            </p>
            <button className="next-button" onClick={retakeQuiz} type="button">Take the quiz again</button>
          </section>
        )}
      </main>
    </>
  );
}
