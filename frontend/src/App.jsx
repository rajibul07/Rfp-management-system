import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CreateRFP from './pages/CreateRFP';
import RFPDetail from './pages/RFPDetail';
import Vendors from './pages/Vendors';
import Proposals from './pages/Proposals';
import './index.css';

function App() {
  return (
    <Router>
      <div>
        <nav className="nav">
          <div className="nav-container">
            <Link to="/" className="nav-brand">
              RFP Manager
            </Link>
            <ul className="nav-links">
              <li>
                <Link to="/" className="nav-link">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/create-rfp" className="nav-link">
                  Create RFP
                </Link>
              </li>
              <li>
                <Link to="/vendors" className="nav-link">
                  Vendors
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create-rfp" element={<CreateRFP />} />
            <Route path="/rfp/:id" element={<RFPDetail />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/proposals/:rfpId" element={<Proposals />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
