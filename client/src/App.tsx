import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import PonyList from './pages/PonyList';
import PonyDetail from './pages/PonyDetail';
import PonyForm from './pages/PonyForm';
import ActivityList from './pages/ActivityList';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="nav">
          <h1>G3 Pony Tracker</h1>
          <ul>
            <li>
              <Link to="/">Ponies</Link>
            </li>
            <li>
              <Link to="/activities">Activities</Link>
            </li>
          </ul>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<PonyList />} />
            <Route path="/ponies/new" element={<PonyForm />} />
            <Route path="/ponies/:id" element={<PonyDetail />} />
            <Route path="/ponies/:id/edit" element={<PonyForm />} />
            <Route path="/activities" element={<ActivityList />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
