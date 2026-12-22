import { useState } from 'react';
import { data } from './data';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [preferenceNote, setPreferenceNote] = useState('');

  const getOpenQuestions = () => {
    const result = [];
    data.issues.forEach(issue => {
      const missing = data.candidates.filter(c => {
        const pos = c.positions.find(p => p.issue_key === issue.issue_key);
        return !pos || !pos.has_statement;
      }).map(c => c.name);
      if (missing.length) result.push({ display: issue.display_name, missing });
    });
    return result;
  };

  const applyPreferences = () => {
    const selected = document.querySelectorAll('input[type="radio"]:checked');
    if (selected.length === 0) {
      setPreferenceNote('Select at least one option.');
      return;
    }
    setPreferenceNote('Preferences saved. In the full app these would lightly highlight candidates with matching public statements (sources always shown). No candidates are hidden.');
  };

  return (
    <>
      <header>
        <h1>Local Political App</h1>
        <p>Clear, sourced information for local elections</p>
      </header>
      <main>
        {view === 'dashboard' && (
          <div className="card">
            <div className="hero-location">Austin, TX • District 5 area</div>
            <h2>Upcoming Elections</h2>
            <div className="candidate-row" style={{ cursor: 'pointer' }} onClick={() => setView('race')}>
              <div>
                <strong style={{ fontSize: '1.1rem' }}>{data.race.office_name} – {data.race.district_or_jurisdiction}</strong><br />
                <span className="meta">{data.race.election_date} • {data.candidates.length} candidates</span>
              </div>
              <button>View race</button>
            </div>
            <div className="source">Sources: <a href={data.race.ballotpedia} target="_blank" rel="noreferrer">Ballotpedia</a> · Official city pages</div>
          </div>
        )}

        {view === 'race' && (
          <>
            <button className="back" onClick={() => setView('dashboard')}>← Back</button>
            <div className="card">
              <h2>{data.race.office_name} – {data.race.district_or_jurisdiction}</h2>
              <div className="meta">Election day: {data.race.election_date}</div>
              <h3>What this race decides</h3>
              <p>{data.race.what_this_race_decides}</p>
              <div className="source"><a href={data.race.source_for_summary} target="_blank" rel="noreferrer">City of Austin</a> · <a href={data.race.ballotpedia} target="_blank" rel="noreferrer">Ballotpedia</a></div>
              
              <h3 style={{ marginTop: '24px' }}>Quick facts from public statements</h3>
              <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                <li><strong>Housing:</strong> Both candidates have public statements. One emphasizes supply plus standards; the other emphasizes faster housing production.</li>
                <li><strong>Public safety:</strong> One candidate has a public statement. The other has no public statement found yet.</li>
              </ul>
            </div>

            <div className="race-summary">
              <strong>At a glance</strong><br />
              Housing positions differ in emphasis. Public safety information is incomplete for one candidate. All details below link to the original public sources.
            </div>

            <div className="card">
              <h2>Candidates</h2>
              {data.candidates.map(c => (
                <div className="candidate-row" key={c.candidate_id}>
                  <div>
                    <strong>{c.name}</strong><br />
                    <span className="badge">{c.incumbent_status}</span>
                    <span className="badge">{c.party_affiliation}</span>
                  </div>
                  <button onClick={() => { setSelectedCandidate(c); setView('candidate'); }}>Profile</button>
                </div>
              ))}
            </div>

            {getOpenQuestions().length > 0 && (
              <div className="gap">
                <strong>Positions not yet stated</strong>
                <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
                  {getOpenQuestions().map((q, i) => (
                    <li key={i}>{q.display} — No public statement found for: {q.missing.join(', ')}</li>
                  ))}
                </ul>
                <div className="source">Last checked Dec 22, 2026. Useful for voters and local reporters.</div>
              </div>
            )}

            <div className="card">
              <h2>Explore with a few questions</h2>
              <p className="meta">Optional. Alignment uses only public statements and is not a recommendation.</p>
              <div className="questions">
                {data.issues.map(issue => (
                  <div key={issue.issue_key} style={{ marginBottom: '20px' }}>
                    <strong>{issue.question_text}</strong>
                    {issue.options.map((opt, i) => (
                      <label key={i}><input type="radio" name={issue.issue_key} value={i} /> {opt}</label>
                    ))}
                  </div>
                ))}
              </div>
              <button onClick={applyPreferences}>Apply preferences</button>
              {preferenceNote && <div className="gap" style={{ marginTop: '16px' }}>{preferenceNote}</div>}
            </div>
          </>
        )}

        {view === 'candidate' && selectedCandidate && (
          <>
            <button className="back" onClick={() => setView('race')}>← Back to race</button>
            <div className="card">
              <h2>{selectedCandidate.name}</h2>
              <div style={{ marginBottom: '8px' }}>
                <span className="badge">{selectedCandidate.incumbent_status}</span>
                <span className="badge">{selectedCandidate.party_affiliation}</span>
              </div>
              <div className="meta">{data.race.office_name} – {data.race.district_or_jurisdiction}</div>
              <h3>About</h3>
              <p>{selectedCandidate.short_bio}</p>
              <div className="source"><a href={selectedCandidate.bio_source_url} target="_blank" rel="noreferrer">Public profile source</a></div>
              
              <h3 style={{ marginTop: '20px' }}>Key public positions</h3>
              <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                {selectedCandidate.positions.map((p, i) => (
                  <li key={i}>
                    <strong>{p.display}:</strong> {p.has_statement ? p.stance_summary : 'No public statement found yet.'}
                  </li>
                ))}
              </ul>
              <p style={{ marginTop: '16px' }}>
                <a className="btn secondary" href={selectedCandidate.campaign_website} target="_blank" rel="noreferrer">Campaign / profile page</a>
              </p>
            </div>
            <div className="card">
              <h2>Public statements</h2>
              {selectedCandidate.positions.map((p, i) => (
                p.has_statement ? (
                  <div key={i} style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' }}>
                    <strong>{p.display}</strong>
                    <p>{p.stance_summary}</p>
                    <div className="source">Source: <a href={p.source_url} target="_blank" rel="noreferrer">{p.source_description}</a></div>
                    {p.media?.length > 0 && (
                      <div className="source">
                        Recordings: {p.media.map((m, idx) => (
                          <span key={m.url}>{idx > 0 && ' · '}<a href={m.url} target="_blank" rel="noreferrer">{m.title}</a></span>
                        ))}
                      </div>
                    )}
                    {p.social_media?.length > 0 && (
                      <div className="source">
                        Social / posts: {p.social_media.map((s, idx) => (
                          <span key={s.url}>{idx > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.summary}</a></span>
                        ))}
                      </div>
                    )}
                    {p.comparison_note && (
                      <div className="gap">
                        <strong>Differing public statements</strong><br />
                        {p.comparison_note}
                        <div className="source">Compare the linked sources directly.</div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div key={i} className="gap"><strong>{p.display}</strong> — No public statement found (last checked {p.last_checked})</div>
                )
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
