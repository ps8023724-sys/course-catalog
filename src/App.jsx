import { Routes, Route, NavLink, Outlet } from 'react-router-dom';
import { Home, Courses, CourseDetail, About, NotFound } from './pages.jsx';

const links = [['/', 'Home'], ['/courses', 'Courses'], ['/about', 'About']];

function Layout() {
  return (
    <>
      <header className="nav-wrap">
        <nav className="nav" aria-label="Main">
          <span className="logo">📚 course.exe</span>
          <ul>
            {links.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="page"><Outlet /></main>
      <footer className="footer">✦ Course Catalog · Web Programming Week 13 · Gachon University ✦</footer>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}