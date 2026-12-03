import { useEffect, useRef, useState } from 'react';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { ApiError, createApiClient } from '@recap/api-client';
import type { Course, PublicConfig } from '@recap/types';
import { useCatalogFilters } from './ui-state.js';

type Runtime = { client: SupabaseClient; config: PublicConfig };
const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Try again';

export function App() {
  const [runtime, setRuntime] = useState<Runtime>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setError('');
    void createApiClient(async () => undefined)
      .config()
      .then((config) => {
        if (active)
          setRuntime({
            config,
            client: createClient(config.supabaseUrl, config.supabaseKey, {
              auth: { flowType: 'pkce', detectSessionInUrl: true },
            }),
          });
      })
      .catch((e: unknown) => {
        if (active) setError(message(e));
      });
    return () => {
      active = false;
    };
  }, [retry]);
  return (
    <div className="app-shell">
      <header>
        <Link className="wordmark" to="/">
          Recap
          <span className="wordmark-dot" />
        </Link>
        <span className="header-context">Your course, in focus</span>
      </header>
      {runtime ? (
        <SessionGate runtime={runtime} />
      ) : (
        <main className="setup-state">
          <h1>Your study desk</h1>
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button onClick={() => setRetry((v) => v + 1)}>Try again</button>
            </>
          ) : (
            <p role="status">Opening Recap…</p>
          )}
        </main>
      )}
      <footer>
        <span>Made for your next “I get it.”</span>
        <span>IIIT Sri City</span>
      </footer>
    </div>
  );
}

function SessionGate({ runtime }: { runtime: Runtime }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  useEffect(() => {
    const { data } = runtime.client.auth.onAuthStateChange((_event, next) => {
      queryClient.clear();
      setSession(next);
      setReady(true);
    });
    void runtime.client.auth.getSession().then(({ data, error }) => {
      if (error) setError('Your sign-in could not be completed. Try signing in again');
      setSession(data.session);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [runtime.client, queryClient]);
  async function signIn() {
    setBusy(true);
    setError('');
    const { error } = await runtime.client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { hd: runtime.config.allowedEmailDomain, prompt: 'select_account' },
      },
    });
    if (error) {
      setError('Google sign-in could not start. Please try again');
      setBusy(false);
    }
  }
  async function signOut() {
    setError('');
    const { error } = await runtime.client.auth.signOut({ scope: 'local' });
    if (error) {
      const { data } = await runtime.client.auth.getSession();
      setError(
        data.session
          ? 'Sign-out failed. Try again'
          : 'Signed out on this device. Server sign-out could not be confirmed.',
      );
      if (!data.session) navigate('/');
      return;
    }
    queryClient.clear();
    setSession(null);
    navigate('/');
  }
  if (!ready)
    return (
      <main className="setup-state">
        <p role="status">Checking your session…</p>
      </main>
    );
  if (!session)
    return (
      <main className="login-layout">
        <section className="login-copy">
          <h1>
            Less searching.
            <br />
            <em>More understanding.</em>
          </h1>
          <p>
            Your slides and notes, one place to study. Ask a question and follow the answer back to
            the page.
          </p>
          <div className="login-note">
            <span>Start with your course</span>
            <p>
              Choose your section. Keep your study material with the people learning it alongside
              you.
            </p>
          </div>
        </section>
        <section className="sign-in" aria-labelledby="sign-in-title">
          <h2 id="sign-in-title">Make room for a little clarity.</h2>
          <p>Sign in with your IIIT Sri City Google account.</p>
          <button
            className="primary"
            onClick={() => void signIn()}
            disabled={busy || !runtime.config.googleEnabled}
          >
            {busy ? 'Opening Google…' : 'Continue with Google'}
          </button>
          <p className="email-note">Use your @{runtime.config.allowedEmailDomain} email</p>
          {!runtime.config.googleEnabled && (
            <p className="email-note">
              Google sign-in will open once campus account setup is complete.
            </p>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </section>
      </main>
    );
  return <Catalog runtime={runtime} session={session} signOut={signOut} signOutError={error} />;
}

function Catalog({
  runtime,
  session,
  signOut,
  signOutError,
}: {
  runtime: Runtime;
  session: Session;
  signOut(): Promise<void>;
  signOutError: string;
}) {
  const api = createApiClient(
    async () => (await runtime.client.auth.getSession()).data.session?.access_token,
  );
  const me = useQuery({ queryKey: ['profile', session.user.id], queryFn: api.me, retry: false });
  const catalog = useQuery({
    queryKey: ['courses', session.user.id],
    queryFn: api.courses,
    enabled: me.isSuccess,
  });
  const [selected, setSelected] = useState<Course>();
  const sectionPanel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selected && window.matchMedia('(max-width: 720px)').matches) {
      sectionPanel.current?.focus();
      sectionPanel.current?.scrollIntoView({ block: 'start' });
    }
  }, [selected]);
  const { program, semester, selectProgram, selectSemester } = useCatalogFilters();
  const visible =
    catalog.data?.filter((course) =>
      course.offerings.some((o) => o.program === program && o.semester === semester),
    ) ?? [];
  return (
    <main className="catalog-layout">
      <div className="catalog-heading">
        <div>
          <h1>Your courses</h1>
          <p>Find your section. Take it one concept at a time.</p>
        </div>
        <button className="quiet" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
      {signOutError && (
        <p className="error" role="alert">
          {signOutError}
        </p>
      )}
      {me.isError ? (
        <div className="error" role="alert">
          <p>{message(me.error)}</p>
          {me.error instanceof ApiError && me.error.status === 403 && (
            <p>Choose your college account when you sign in again.</p>
          )}
          <button onClick={() => void signOut()}>Use another account</button>
        </div>
      ) : (
        <>
          <div className="catalog-workspace">
            <section className="course-list" aria-labelledby="browse-title">
              <h2 id="browse-title">Find your course</h2>
              <div className="filters">
                <label>
                  Program
                  <select
                    value={program}
                    onChange={(e) => {
                      selectProgram(e.target.value);
                      setSelected(undefined);
                    }}
                  >
                    <option value="CSE">Computer Science</option>
                    <option value="AIDS">AI & Data Science</option>
                    <option value="ECE">Electronics & Communication</option>
                  </select>
                </label>
                <label>
                  Semester
                  <select
                    value={semester}
                    onChange={(e) => {
                      selectSemester(Number(e.target.value));
                      setSelected(undefined);
                    }}
                  >
                    {[1, 2, 3, 4].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {catalog.isLoading || me.isLoading ? (
                <p role="status">Loading your courses…</p>
              ) : catalog.isError ? (
                <div role="alert">
                  <p>{message(catalog.error)}</p>
                  <button onClick={() => void catalog.refetch()}>Retry courses</button>
                </div>
              ) : visible.length === 0 ? (
                <p className="empty">No courses have been added for this semester yet.</p>
              ) : (
                <ul>
                  {visible.map((course) => (
                    <li key={course.id}>
                      <button
                        className={`course-row ${selected?.id === course.id ? 'selected' : ''}`}
                        onClick={() => setSelected(course)}
                        aria-pressed={selected?.id === course.id}
                      >
                        <span className="course-code">
                          {course.offerings.find(
                            (o) => o.program === program && o.semester === semester,
                          )?.officialCode ?? 'Code not published'}
                        </span>
                        <span className="course-title">{course.title}</span>
                        <span className="row-action">Sections</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="source-note">
                2025 curriculum · Semesters 1–4{' '}
                <a
                  href={
                    visible[0]?.offerings.find((o) => o.program === program)?.sourceUrl ??
                    'https://iiits.ac.in/academics/'
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Institute source
                </a>
              </p>
            </section>
            <aside
              className="section-panel"
              aria-live="polite"
              aria-label="Course sections"
              tabIndex={-1}
              ref={sectionPanel}
            >
              {selected ? (
                <Sections key={selected.id} course={selected} api={api} />
              ) : (
                <>
                  <span className="page-mark" aria-hidden="true">
                    r.
                  </span>
                  <h2>A place for every course.</h2>
                  <p>Select a course to see its sections, instructor and term.</p>
                  <p className="panel-note">Your materials stay within the sections you join.</p>
                </>
              )}
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

function Sections({ course, api }: { course: Course; api: ReturnType<typeof createApiClient> }) {
  const client = useQueryClient();
  const sections = useQuery({
    queryKey: ['sections', course.id],
    queryFn: () => api.sections(course.id),
  });
  const change = useMutation({
    mutationFn: ({ id, enrolled }: { id: string; enrolled: boolean }) =>
      enrolled ? api.unenroll(id) : api.enroll(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ['sections', course.id] }),
  });
  return (
    <>
      <h2>{course.title}</h2>
      <p>Choose the section you attend.</p>
      {sections.isLoading ? (
        <p role="status">Loading sections…</p>
      ) : sections.isError ? (
        <div role="alert">
          <p>{message(sections.error)}</p>
          <button onClick={() => void sections.refetch()}>Retry sections</button>
        </div>
      ) : sections.data?.length === 0 ? (
        <p className="empty">
          No teaching sections have been added yet. Your course rep can confirm the instructor and
          term before enrollment opens.
        </p>
      ) : (
        <ul className="sections">
          {sections.data?.map((s) => (
            <li key={s.id}>
              <h3>Section {s.label}</h3>
              <p>
                {s.instructor}
                <br />
                {s.term}
              </p>
              <button
                className={s.enrolled ? 'quiet' : 'primary'}
                disabled={change.isPending}
                onClick={() => change.mutate({ id: s.id, enrolled: s.enrolled })}
              >
                {change.isPending && change.variables.id === s.id
                  ? 'Updating…'
                  : s.enrolled
                    ? 'Leave section'
                    : 'Join section'}
              </button>
              {s.enrolled && <span className="enrolled">Enrolled</span>}
            </li>
          ))}
        </ul>
      )}
      {change.isError && (
        <p className="error" role="alert">
          {message(change.error)}
        </p>
      )}
    </>
  );
}
