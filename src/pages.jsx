import { useState } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { courses, levels } from './data.js';

const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

function Window({ title, children }) {
  return (
    <section className="win">
      <div className="win-bar">
        <span>✦ {title}</span>
        <span className="win-btns" aria-hidden="true"><i>_</i><i>□</i><i>x</i></span>
      </div>
      <div className="win-body">{children}</div>
    </section>
  );
}

function SeatBar({ course }) {
  const pct = Math.round((course.enrolled / course.seats) * 100);
  const full = course.enrolled >= course.seats;
  return (
    <div className="seats">
      <div className="seat-track" role="img" aria-label={`${course.enrolled} of ${course.seats} seats taken`}>
        <i style={{ width: `${pct}%` }} className={full ? 'full' : ''} />
      </div>
      <small>{full ? 'Full' : `${course.seats - course.enrolled} seats left`}</small>
    </div>
  );
}

function CourseCard({ course }) {
  return (
    <article className="card">
      <div className="card-top">
        <small>{course.code}</small>
        <span className={`badge ${course.level.toLowerCase()}`}>{course.level}</span>
      </div>
      <h2>{course.name}</h2>
      <p className="prof">👩‍🏫 {course.professor}</p>
      <p>{course.description}</p>
      <p className="stars" aria-label={`Rating ${course.rating} out of 5`}>{stars(course.rating)} <small>{course.rating}</small></p>
      <SeatBar course={course} />
      <Link className="btn small" to={`/courses/${course.id}`}>View details</Link>
    </article>
  );
}

export function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const featured = [...courses].sort((a, b) => b.rating - a.rating).slice(0, 3);
  const professors = new Set(courses.map((c) => c.professor)).size;
  const credits = courses.reduce((sum, c) => sum + c.credits, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : '/courses');
  };

  return (
    <>
      <Window title="welcome.exe">
        <h1>Find your next course ♡</h1>
        <p>Search by course name, code or professor, then open a course for the schedule, topics and prerequisites.</p>
        <form className="search" onSubmit={handleSearch}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “React” or “Prof. Lee”…" aria-label="Search courses" />
          <button className="btn" type="submit">Search</button>
        </form>
        <div className="levels">
          {levels.slice(1).map((l) => (
            <Link key={l} className="chip" to={`/courses?level=${l}`}>{l}</Link>
          ))}
        </div>
      </Window>

      <div className="stats">
        <div className="stat"><b>{courses.length}</b><span>courses</span></div>
        <div className="stat"><b>{professors}</b><span>professors</span></div>
        <div className="stat"><b>{credits}</b><span>total credits</span></div>
      </div>

      <h2 className="tape">top rated this semester</h2>
      <div className="grid">
        {featured.map((c) => <CourseCard key={c.id} course={c} />)}
      </div>
    </>
  );
}

export function Courses() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const level = params.get('level') || 'All';
  const sort = params.get('sort') || 'name';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const shown = courses
    .filter((c) => `${c.name} ${c.code} ${c.professor}`.toLowerCase().includes(q.toLowerCase()))
    .filter((c) => level === 'All' || c.level === level)
    .sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'seats') return (b.seats - b.enrolled) - (a.seats - a.enrolled);
      return a.name.localeCompare(b.name);
    });

  return (
    <>
      <h1 className="tape">all courses</h1>
      <div className="toolbar">
        <input value={q} onChange={(e) => update('q', e.target.value)} placeholder="Search name, code or professor…" aria-label="Search courses" />
        <select value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Sort courses">
          <option value="name">Sort: A–Z</option>
          <option value="rating">Sort: Top rated</option>
          <option value="seats">Sort: Most seats left</option>
        </select>
      </div>
      <div className="filters" role="group" aria-label="Filter by level">
        {levels.map((l) => (
          <button key={l} className={l === level ? 'chip on' : 'chip'} onClick={() => update('level', l)}>{l}</button>
        ))}
      </div>
      <p className="count">{shown.length} course{shown.length === 1 ? '' : 's'} found</p>
      {shown.length === 0 ? (
        <Window title="no_results.txt">
          <p>No courses match your search. Try a different word or clear the filters.</p>
          <button className="btn" onClick={() => setParams({})}>Clear filters</button>
        </Window>
      ) : (
        <div className="grid">
          {shown.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      )}
    </>
  );
}

export function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enrolled, setEnrolled] = useState(false);

  const index = courses.findIndex((c) => c.id === id);
  const course = courses[index];

  if (!course) {
    return (
      <Window title="error.exe">
        <p>Course not found.</p>
        <Link className="btn" to="/courses">Back to courses</Link>
      </Window>
    );
  }
  const prev = courses[index - 1];
  const next = courses[index + 1];
  const full = course.enrolled >= course.seats;

  return (
    <>
      <button className="btn ghost small" onClick={() => navigate(-1)}>← Back</button>
      <Window title={`${course.code}.exe`}>
        <div className="card-top">
          <small>{course.code} · {course.department}</small>
          <span className={`badge ${course.level.toLowerCase()}`}>{course.level}</span>
        </div>
        <h1>{course.name}</h1>
        <p className="prof">👩‍🏫 {course.professor}</p>
        <p>{course.description}</p>
        <p className="stars">{stars(course.rating)} <small>{course.rating} / 5</small></p>

        <dl className="info">
          <div><dt>Semester</dt><dd>{course.semester}</dd></div>
          <div><dt>Schedule</dt><dd>{course.schedule}</dd></div>
          <div><dt>Room</dt><dd>{course.room}</dd></div>
          <div><dt>Credits</dt><dd>{course.credits}</dd></div>
        </dl>

        <h2>What you'll learn</h2>
        <ul className="tags">{course.topics.map((t) => <li key={t}>{t}</li>)}</ul>

        <h2>Prerequisites</h2>
        {course.prerequisites.length === 0 ? (
          <p>None. Open to everyone.</p>
        ) : (
          <ul className="tags">
            {course.prerequisites.map((pid) => {
              const p = courses.find((c) => c.id === pid);
              return <li key={pid}><Link to={`/courses/${pid}`}>{p.name}</Link></li>;
            })}
          </ul>
        )}

        <h2>Seats</h2>
        <SeatBar course={course} />
        <button className="btn" disabled={full && !enrolled} onClick={() => setEnrolled(!enrolled)}>
          {enrolled ? 'Enrolled ✓ (click to drop)' : full ? 'Course full' : 'Enroll in this course'}
        </button>
      </Window>

      <div className="pager">
        {prev ? <Link className="btn ghost small" to={`/courses/${prev.id}`}>← {prev.name}</Link> : <span />}
        {next ? <Link className="btn ghost small" to={`/courses/${next.id}`}>{next.name} →</Link> : <span />}
      </div>
    </>
  );
}

export function About() {
  return (
    <Window title="about.txt">
      <h1>About this app</h1>
      <p>A course catalog built with React and React Router v6 for Web Programming, Week 13.</p>
      <h2>What's inside</h2>
      <ul className="tags">
        {['Routes & Route', 'NavLink active styling', 'Nested layout + Outlet', 'useParams', 'useNavigate', 'useSearchParams', '404 catch-all'].map((t) => <li key={t}>{t}</li>)}
      </ul>
      <Link className="btn" to="/courses">Browse courses</Link>
    </Window>
  );
}

export function NotFound() {
  return (
    <Window title="error404.exe">
      <h1>404: page not found</h1>
      <p>This page wandered off. Let's get you home.</p>
      <Link className="btn" to="/">Back to home</Link>
    </Window>
  );
}