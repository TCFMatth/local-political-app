import { useState, useEffect } from 'react';
import { data as sampleData } from './data';
import { supabase } from './supabaseClient';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [preferenceNote, setPreferenceNote] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [races, setRaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [usingSample, setUsingSample] = useState(true);
  const [currentRace, setCurrentRace] = useState(null);
  const [user, setUser] = useState(null);
  const [savedLocation, setSavedLocation] = useState('');
  const [notify, setNotify] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  const API_KEY = import.meta.env.VITE_GOOGLE_CIVIC_API_KEY;

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) loadUserSettings(session.user.id);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) loadUserSettings(session.user.id);
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadUserSettings = async (userId) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (data) {
      setSavedLocation(data.location || '');
      setLocationInput(data.location || '');
      setNotify(data.notify || false);
    }
  };

  const saveSettings = async () => {
    if (!supabase || !user) return;
    const { error } = await supabase
      .from('user_settings')
      .upsert({
        user_id: user.id,
        location: locationInput,
        notify,
        updated_at: new Date().toISOString()
      });
    if (!error) {
      setSavedLocation(locationInput);
      setAuthMessage('Location and notification preference saved.');
    }
  };

  const signIn = async () => {
    if (!supabase) {
      setAuthMessage('Supabase not configured.');
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({ email: authEmail });
    setAuthMessage(error ? error.message : 'Check your email for the login link.');
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setSavedLocation('');
  };

  const loadRaces = async () => {
    if (!locationInput.trim()) return;
    setLoading(true);
    setUsingSample(false);

    if (!API_KEY) {
      // Fall back to sample
      setRaces([{
        ...sampleData.race,
        candidates: sampleData.candidates,
        location: 'Sample data (no API key)'
      }]);
      setUsingSample(true);
      setLoading(false);
      return;
    }

    try {
      const url = `https://www.googleapis.com/civicinfo/v2/voterinfo?address=${encodeURIComponent(locationInput)}&key=${API_KEY}`;
      const res = await fetch(url);
      const json = await res.json();

      if (json.contests && json.contests.length > 0) {
        const mapped = json.contests.map((contest, idx) => ({
          race_id: `civic-${idx}`,
          office_name: contest.office || 'Contest',
          district_or_jurisdiction: contest.district?.name || locationInput,
          election_date: json.election?.electionDay || 'Upcoming',
          what_this_race_decides: contest.type === 'Referendum' 
            ? 'This is a ballot measure.' 
            : `This is the next election for this office. Candidates marked as incumbents are current officeholders running for re-election.`,
          source_for_summary: 'https://developers.google.com/civic-information',
          ballotpedia: 'https://ballotpedia.org',
          candidates: (contest.candidates || []).map((cand, cidx) => ({
            candidate_id: `cand-${idx}-${cidx}`,
            name: cand.name,
            party_affiliation: cand.party || 'Nonpartisan',
            incumbent_status: cand.incumbent ? 'incumbent (running for re-election)' : 'candidate',
            short_bio: cand.incumbent 
              ? 'Current officeholder running for re-election in this contest.' 
              : 'Candidate in this contest.',
            bio_source_url: cand.candidateUrl || 'https://ballotpedia.org',
            campaign_website: cand.candidateUrl || '#',
            positions: []
          }))
        }));
        setRaces(mapped);
      } else {
        setRaces([]);
      }
    } catch (err) {
      console.error(err);
      setRaces([]);
    }
    setLoading(false);
  };

  const getOpenQuestions = () => {
    if (!currentRace) return [];
    const result = [];
    sampleData.issues.forEach(issue => {
      const missing = (currentRace.candidates || []).filter(c => {
        const pos = c.positions?.find(p => p.issue_key === issue.issue_key);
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
        <div style={{ marginTop: '8px', fontSize: '0.9rem' }}>
          {user ? (
            <>
              Signed in as {user.email} · <button className="secondary" onClick={signOut} style={{ padding: '4px 8px', fontSize: '0.85rem' }}>Sign out</button>
            </>
          ) : supabase ? (
            <span className="meta">Sign in to save your location and get notified of new races</span>
          ) : (
            <span className="meta">Login not configured (add Supabase keys)</span>
          )}
        </div>
      </header>
      <main>
        {view === 'dashboard' && (
          <>
            {!user && supabase && (
              <div className="card">
                <h2>Sign in</h2>
                <p className="meta">Save your location and get notified when new races appear.</p>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input
                    type="email"
                    placeholder="Your email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <button onClick={signIn}>Send login link</button>
                </div>
                {authMessage && <p className="meta">{authMessage}</p>}
              </div>
            )}

            {user && (
              <div className="card">
                <h2>Your location & notifications</h2>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="ZIP or city, state"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <button onClick={saveSettings}>Save</button>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
                  Notify me when new races appear for this location
                </label>
                {savedLocation && <p className="meta">Saved location: {savedLocation}</p>}
                {authMessage && <p className="meta">{authMessage}</p>}
              </div>
            )}

            <div className="card">
              <h2>Find races near you</h2>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input
                type="text"
                placeholder="Enter ZIP code or city, state"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '1rem' }}
              />
              <button onClick={loadRaces} disabled={loading}>
                {loading ? 'Loading...' : 'Search'}
              </button>
            </div>
            {usingSample && races.length === 0 && (
              <p className="meta">No API key set — showing sample data. Enter a location to try the live search (or add a key for real results).</p>
            )}
            {races.length === 0 && !loading && locationInput && (
              <p className="meta">No contests found for that location, or API key is missing. Showing sample below.</p>
            )}
            {(races.length > 0 ? races : [{
              ...sampleData.race,
              candidates: sampleData.candidates,
              location: 'Sample – Austin, TX'
            }]).map((race, i) => (
              <div className="candidate-row" key={i} style={{ cursor: 'pointer' }} onClick={() => { setCurrentRace(race); setView('race'); }}>
                <div>
                  <strong style={{ fontSize: '1.1rem' }}>{race.office_name} – {race.district_or_jurisdiction}</strong><br />
                  <span className="meta">{race.election_date} • {(race.candidates || []).length} candidates</span>
                  {race.location && <div className="meta">{race.location}</div>}
                  <div className="meta">Shows who is on the ballot (including current officeholders running for re-election)</div>
                </div>
                <button>View race</button>
              </div>
            ))}
            <div className="source" style={{ marginTop: '12px' }}>
              Live data from Google Civic Information API when a key is configured. Sample data shown otherwise.
            </div>
          </div>
          </>
        )}

        {view === 'race' && currentRace && (
          <>
            <button className="back" onClick={() => setView('dashboard')}>← Back</button>
            <div className="card">
              <h2>{currentRace.office_name} – {currentRace.district_or_jurisdiction}</h2>
              <div className="meta">Election day: {currentRace.election_date}</div>
              <h3>What this race decides</h3>
              <p>{currentRace.what_this_race_decides}</p>
              <div className="source">
                <a href={currentRace.source_for_summary} target="_blank" rel="noreferrer">Source</a>
                {currentRace.ballotpedia && <> · <a href={currentRace.ballotpedia} target="_blank" rel="noreferrer">Ballotpedia</a></>}
              </div>
            </div>

            <div className="card">
              <h2>Candidates</h2>
              {(currentRace.candidates || []).map(c => (
                <div className="candidate-row" key={c.candidate_id}>
                  <div>
                    <strong>{c.name}</strong><br />
                    <span className="badge">{c.incumbent_status}</span>
                    <span className="badge">{c.party_affiliation}</span>
                  </div>
                  <button onClick={() => { setSelectedCandidate(c); setView('candidate'); }}>Profile</button>
                </div>
              ))}
              {(currentRace.candidates || []).length === 0 && <p className="meta">No candidate details available for this contest yet.</p>}
            </div>

            {getOpenQuestions().length > 0 && (
              <div className="gap">
                <strong>Positions not yet stated</strong>
                <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
                  {getOpenQuestions().map((q, i) => (
                    <li key={i}>{q.display} — No public statement found for: {q.missing.join(', ')}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card">
              <h2>Explore with a few questions</h2>
              <p className="meta">Optional. Alignment uses only public statements and is not a recommendation.</p>
              <div className="questions">
                {sampleData.issues.map(issue => (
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
              <h3>About</h3>
              <p>{selectedCandidate.short_bio}</p>
              <div className="source"><a href={selectedCandidate.bio_source_url} target="_blank" rel="noreferrer">Public profile source</a></div>
              {selectedCandidate.campaign_website && selectedCandidate.campaign_website !== '#' && (
                <p style={{ marginTop: '16px' }}>
                  <a className="btn secondary" href={selectedCandidate.campaign_website} target="_blank" rel="noreferrer">Campaign / profile page</a>
                </p>
              )}
            </div>
            {selectedCandidate.positions?.length > 0 && (
              <div className="card">
                <h2>Public statements</h2>
                {selectedCandidate.positions.map((p, i) => (
                  <div key={i}>
                    <strong>{p.display}</strong>
                    <p>{p.stance_summary || 'No detailed statement available.'}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}