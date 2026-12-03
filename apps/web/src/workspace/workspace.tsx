import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Course, Section } from '@recap/types';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { AskPanel } from './ask-panel.js';
import { StudyPanel } from './study-panel.js';
import { UploadDialog } from './upload-dialog.js';
import { SourceDialog } from './source-dialog.js';
import { sampleMaterials, sampleQuestion, type DeskMaterial } from './preview-data.js';

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'materials', label: 'Materials', icon: FolderOpen },
  { id: 'ask', label: 'Ask Recap', icon: MessageSquare },
  { id: 'practice', label: 'Practice', icon: GraduationCap },
] as const;

export function CourseWorkspace({
  course,
  section,
  view,
  signOut,
  signOutError,
}: {
  course: Course;
  section: Section;
  view: string;
  signOut(): Promise<void>;
  signOutError: string;
}) {
  const navigate = useNavigate();
  const base = `/courses/${course.id}/sections/${section.id}`;
  const [samples, setSamples] = useState(true);
  const [localMaterials, setLocalMaterials] = useState<DeskMaterial[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [source, setSource] = useState<DeskMaterial>();
  const [sourcePage, setSourcePage] = useState(1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All sources');
  const main = useRef<HTMLElement>(null);
  const materials = [...(samples ? sampleMaterials : []), ...localMaterials];
  const visible = materials.filter(
    (material) =>
      material.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'All sources' || material.kind === filter),
  );
  const current = navigation.find((item) => item.id === view);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [view]);
  function openSource(material: DeskMaterial, page = 1) {
    setSourcePage(page);
    setSource(material);
  }
  function askSample() {
    setSamples(true);
    setShowAnswer(true);
    navigate(`${base}/ask`);
  }
  function setSampleMode() {
    setSamples((value) => !value);
    setShowAnswer(false);
    setSaved(false);
    setNotice('');
  }
  return (
    <div className="course-desk">
      <a className="skip-link" href="#workspace-content">
        Skip to workspace
      </a>
      <aside className="desk-sidebar" aria-label="Course navigation">
        <Link className="wordmark" to="/" aria-label="Recap · All courses">
          Recap
          <span className="wordmark-dot" />
        </Link>
        <Link className="back-courses" to="/">
          <ArrowLeft size={15} />
          All courses
        </Link>
        <div className="sidebar-course">
          <span className="course-monogram" aria-hidden="true">
            {course.title
              .split(' ')
              .slice(0, 2)
              .map((word) => word[0])
              .join('')}
          </span>
          <h2>{course.title}</h2>
          <span>Section {section.label}</span>
        </div>
        <nav aria-label="Workspace">
          {navigation.map(({ id, label, icon: Icon }) => (
            <Link key={id} to={`${base}/${id}`} aria-current={view === id ? 'page' : undefined}>
              <Icon size={18} strokeWidth={1.7} />
              <span>{label}</span>
              {id === 'materials' && <small>{materials.length}</small>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="desk-note">
            <BookOpen size={18} />
            <p>
              A little clearer,
              <br />
              one page at a time.
            </p>
          </div>
          <button className="text-button" onClick={() => void signOut()}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
      <div className="desk-body">
        <div className="desk-topbar">
          <div className="breadcrumbs">
            <Link to="/">My courses</Link>
            <ChevronRight size={13} />
            <span>{course.title}</span>
            <ChevronRight size={13} />
            <strong>{current?.label ?? 'Page not found'}</strong>
          </div>
          <span className="section-chip">
            <Check size={13} />
            Section {section.label}
          </span>
        </div>
        <div className="workspace-preview">
          <span>
            <span className="preview-dot" />
            UI preview · {samples ? 'Sample study pack' : 'No sample material'}
            <span className="preview-explanation"> · Uploads and AI are not connected</span>
          </span>
          <button className="text-button" onClick={setSampleMode}>
            {samples ? 'Hide samples' : 'Load samples'}
          </button>
        </div>
        {signOutError && (
          <p className="error desk-alert" role="alert">
            {signOutError}
          </p>
        )}
        <main id="workspace-content" className="desk-main" ref={main} tabIndex={-1}>
          {notice && (
            <div className="desk-notice" role="status">
              <Check size={16} />
              <span>{notice}</span>
              <button className="text-button" onClick={() => setNotice('')}>
                Dismiss
              </button>
            </div>
          )}
          <section hidden={view !== 'overview'} aria-label="Course overview">
            <div className="view-title">
              <div>
                <h1>Your course. A little clearer.</h1>
                <p>
                  {course.title} <span className="inline-dot">·</span> Section {section.label}
                </p>
              </div>
              <button className="primary" onClick={() => setUploadOpen(true)}>
                <Plus size={17} />
                Add material
              </button>
            </div>
            <div className="overview-grid">
              <div className="overview-primary">
                {samples ? (
                  <section className="continue-reading">
                    <div className="reading-copy">
                      <h2>
                        Big ideas,
                        <br />
                        <em>smaller steps.</em>
                      </h2>
                      <p>
                        Start with the source. Then work through the parts that haven’t clicked yet.
                      </p>
                      <button
                        className="primary"
                        onClick={() => {
                          const first = sampleMaterials[0];
                          if (first) openSource(first);
                        }}
                      >
                        Open sample slides
                        <ArrowRight size={16} />
                      </button>
                    </div>
                    <button
                      className="paper-stack"
                      aria-label="Preview Algorithms and complexity sample"
                      onClick={() => {
                        const first = sampleMaterials[0];
                        if (first) openSource(first);
                      }}
                    >
                      <span className="paper-inner">
                        <span className="paper-heading">
                          Algorithms &<br />
                          complexity
                        </span>
                        <span className="paper-rule" />
                        <span className="paper-equation">n → n/2 → n/4</span>
                        <span className="paper-caption">
                          A way to narrow
                          <br />
                          the search.
                        </span>
                        <span className="paper-number">02 / SAMPLE</span>
                      </span>
                    </button>
                  </section>
                ) : (
                  <div className="overview-empty">
                    <FolderOpen size={30} />
                    <h2>Make room for your material.</h2>
                    <p>
                      Preview adding slides or notes, or load the sample study pack to explore the
                      workspace.
                    </p>
                    <button className="primary" onClick={() => setUploadOpen(true)}>
                      <Upload size={16} />
                      Preview an upload
                    </button>
                    <button className="text-button" onClick={() => setSamples(true)}>
                      Explore the sample pack
                      <ArrowRight size={15} />
                    </button>
                  </div>
                )}
                <div className="section-title">
                  <h2>On your desk</h2>
                  <Link to={`${base}/materials`}>
                    View all
                    <ArrowRight size={14} />
                  </Link>
                </div>
                {materials.length ? (
                  <ul className="material-list compact">
                    {materials.slice(0, 4).map((material) => (
                      <li key={material.id}>
                        <MaterialRow material={material} onOpen={() => openSource(material)} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="library-empty-note">
                    No material here yet. Your course library will start with its first upload.
                  </p>
                )}
              </div>
              <aside className="overview-aside">
                <section className="question-prompt">
                  <MessageSquare size={21} />
                  <h2>Untangle a concept.</h2>
                  <p>See what a source-backed conversation will feel like.</p>
                  <button onClick={askSample}>
                    {sampleQuestion}
                    <ArrowRight size={17} />
                  </button>
                  <span className="preview-note">Opens a written Q&A example</span>
                </section>
                <section className="practice-prompt">
                  <div className="section-title">
                    <h2>A little recall</h2>
                    <GraduationCap size={20} />
                  </div>
                  <p>Close your notes. Give your memory a turn.</p>
                  <Link className="desk-link" to={`${base}/practice`}>
                    Open sample practice
                    <ArrowRight size={16} />
                  </Link>
                </section>
                <section className="section-details">
                  <h2>About this section</h2>
                  <dl>
                    <dt>Instructor</dt>
                    <dd>{section.instructor}</dd>
                    <dt>Term</dt>
                    <dd>{section.term}</dd>
                  </dl>
                  <p>
                    Sample material is authored for this interface. It is not part of the official
                    curriculum.
                  </p>
                </section>
              </aside>
            </div>
          </section>
          <section hidden={view !== 'materials'} aria-label="Materials workspace">
            <div className="view-title">
              <div>
                <h1>Everything starts here.</h1>
                <p>Slides, notes, and the pages you’ll come back to.</p>
              </div>
              <button className="primary" onClick={() => setUploadOpen(true)}>
                <Plus size={17} />
                Add material
              </button>
            </div>
            <div className="library-tools">
              <div className="search-field">
                <Search size={18} />
                <label className="sr-only" htmlFor="material-search">
                  Search materials
                </label>
                <input
                  id="material-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find something on your desk…"
                />
              </div>
              <label className="sr-only" htmlFor="source-filter">
                Filter source type
              </label>
              <select
                id="source-filter"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                {['All sources', 'Slides', 'Typed notes', 'Handwritten notes'].map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </select>
            </div>
            <div className="library-labels">
              <span>Material</span>
              <span>Pages</span>
              <span>Availability</span>
            </div>
            {visible.length ? (
              <ul className="material-list full">
                {visible.map((material) => (
                  <li key={material.id}>
                    <MaterialRow material={material} onOpen={() => openSource(material)} />
                    {!material.sample && (
                      <button
                        className="icon-button remove-material"
                        aria-label={`Remove ${material.title}`}
                        onClick={() => {
                          setLocalMaterials((previous) =>
                            previous.filter((item) => item.id !== material.id),
                          );
                          setNotice('Removed from this device-only preview.');
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="desk-empty">
                <Search size={28} />
                <h2>{materials.length ? 'Nothing matches that search.' : 'Your desk is ready.'}</h2>
                <p>
                  {materials.length
                    ? 'Try another title or source type.'
                    : 'Add a file to preview the flow, or explore the sample study pack.'}
                </p>
                {materials.length ? (
                  <button
                    className="quiet"
                    onClick={() => {
                      setSearch('');
                      setFilter('All sources');
                    }}
                  >
                    Clear filters
                  </button>
                ) : (
                  <button className="primary" onClick={() => setUploadOpen(true)}>
                    Add material
                  </button>
                )}
              </div>
            )}
            <p className="library-disclaimer">
              <BookOpen size={16} />
              Official slides, typed notes and handwritten notes will stay distinguishable in every
              answer.
            </p>
          </section>
          <div hidden={view !== 'ask'}>
            <AskPanel
              samples={samples}
              onSource={() => {
                const first = sampleMaterials[0];
                if (first) openSource(first, 2);
              }}
              showAnswer={showAnswer}
              onSample={askSample}
              saved={saved}
              onSave={() => setSaved((value) => !value)}
            />
          </div>
          <div hidden={view !== 'practice'}>
            <StudyPanel samples={samples} enableSamples={() => setSamples(true)} />
          </div>
          {!current && (
            <div className="desk-empty">
              <h1>That page isn’t on this desk.</h1>
              <p>Head back to your course overview.</p>
              <Link className="desk-link" to={`${base}/overview`}>
                Course overview
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
          {saved && view === 'overview' && (
            <button className="saved-answer" onClick={() => navigate(`${base}/ask`)}>
              <Bookmark size={17} />
              <span>Saved this visit: {sampleQuestion}</span>
              <ArrowRight size={16} />
            </button>
          )}
          <div className="desk-bottomline">
            <span>One course. Everything in context.</span>
            <span>Recap</span>
          </div>
        </main>
      </div>
      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onAdd={(items) => {
          setLocalMaterials((previous) => [...previous, ...items]);
          setSearch('');
          setFilter('All sources');
          setNotice(
            `${items.length === 1 ? 'File added' : `${items.length} files added`} to this device-only preview. Nothing was uploaded.`,
          );
          navigate(`${base}/materials`);
        }}
      />
      <SourceDialog
        material={source}
        initialPage={sourcePage}
        onClose={() => setSource(undefined)}
      />
    </div>
  );
}

function MaterialRow({ material, onOpen }: { material: DeskMaterial; onOpen(): void }) {
  return (
    <button className="material-row" onClick={onOpen}>
      <span
        className={`material-icon ${material.kind === 'Handwritten notes' ? 'handwritten' : ''}`}
      >
        <FileText size={21} strokeWidth={1.5} />
      </span>
      <span className="material-name">
        <strong>{material.title}</strong>
        <small>{material.detail}</small>
      </span>
      <span className="material-pages">
        {material.pages ?? '—'}
        <small>{material.pages === 1 ? 'page' : 'pages'}</small>
      </span>
      <span className="material-status">{material.sample ? 'Sample' : 'Device only'}</span>
      <ChevronRight size={17} />
    </button>
  );
}
