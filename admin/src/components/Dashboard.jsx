import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bitcoin, 
  Wallet, 
  Save, 
  LogOut, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Menu,
  X
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [btcAddress, setBtcAddress] = useState('');
  const [usdtAddress, setUsdtAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSettings();
  }, []);

  // Close sidebar on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 768) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const fetchSettings = async () => {
    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${apiBaseUrl}/api/settings`);
      const data = await response.json();
      setBtcAddress(data.btc_address || '');
      setUsdtAddress(data.usdt_address || '');
    } catch (err) {
      console.error('Error fetching settings:', err);
      setMessage({ type: 'error', text: 'Failed to load settings from server.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    const token = localStorage.getItem('admin_token');
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

    try {
      const response = await fetch(`${apiBaseUrl}/api/settings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          btc_address: btcAddress,
          usdt_address: usdtAddress
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Wallet addresses updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to update settings.' });
      }
    } catch (err) {
      console.error('Error saving settings:', err);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Loader2 className="animate-spin" size={44} />
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">

      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-icon">
            <LayoutDashboard color="#fff" size={22} />
          </div>
          <h2>Admin Panel</h2>
          <button
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <button className="nav-item active">
            <Wallet size={20} />
            <span>Wallet Settings</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-content">

        {/* Mobile top bar */}
        <div className="mobile-topbar">
          <button
            className="hamburger-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <span className="mobile-topbar-title">Admin Panel</span>
        </div>

        <header className="content-header">
          <div className="header-info">
            <h1>Wallet Management</h1>
            <p>Update your donation addresses across the platform.</p>
          </div>
          <div className="header-actions">
            {/* Payment page link removed — located in root directory */}
          </div>
        </header>

        {message.text && (
          <div className={`message-banner ${message.type}`}>
            {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="settings-grid">
          <div className="settings-card">
            <div className="card-header">
              <Bitcoin className="btc-icon" size={24} />
              <h3>Configuration</h3>
            </div>

            <form onSubmit={handleSave} className="settings-form">
              <div className="form-group">
                <label htmlFor="btc">Bitcoin (BTC) Address</label>
                <div className="input-wrapper">
                  <input
                    id="btc"
                    type="text"
                    value={btcAddress}
                    onChange={(e) => setBtcAddress(e.target.value)}
                    placeholder="Enter BTC wallet address"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="usdt">USDT (TRC-20) Address</label>
                <div className="input-wrapper">
                  <input
                    id="usdt"
                    type="text"
                    value={usdtAddress}
                    onChange={(e) => setUsdtAddress(e.target.value)}
                    placeholder="Enter USDT TRC-20 address"
                    required
                  />
                </div>
              </div>

              <div className="form-footer">
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="info-card">
            <h3>Live Integration</h3>
            <p>Changes saved here will reflect instantly on your public payment page. Double-check addresses before saving.</p>
            <div className="info-badge">
              <CheckCircle2 size={14} />
              <span>Database Synced</span>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default Dashboard;
