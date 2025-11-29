import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

// Get API host and port from environment variables
const API_HOST = process.env.REACT_APP_API_HOST || 'localhost';
const API_PORT = process.env.REACT_APP_API_PORT || 13579;
const API_BASE_URL = `http://${API_HOST}:${API_PORT}`;

function App() {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'dark';
  });

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    pc_mac: '',
    pc_ip: '',
    pc_status_ip: '',
    broadcast: ''
  });

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const fetchMachines = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/machines`);
      setMachines(res.data);
    } catch (error) {
      console.error('Error fetching machines:', error);
    }
  };

  const fetchMachineStatus = async (machineId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/machines/${machineId}/status`);
      setMachines(prev => prev.map(m => 
        m.id === machineId ? { ...m, online: res.data.online } : m
      ));
    } catch (error) {
      console.error('Error fetching machine status:', error);
    }
  };

  const startMachine = async (machineId) => {
    setLoading(prev => ({ ...prev, [machineId]: true }));
    try {
      await axios.post(`${API_BASE_URL}/machines/${machineId}/start`);
      // Immediately check status after starting
      await fetchMachineStatus(machineId);
    } catch (error) {
      console.error('Error starting machine:', error);
    } finally {
      setLoading(prev => ({ ...prev, [machineId]: false }));
    }
  };

  const addMachine = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/machines`, formData);
      setFormData({
        name: '',
        pc_mac: '',
        pc_ip: '',
        pc_status_ip: '',
        broadcast: ''
      });
      setShowAddForm(false);
      fetchMachines();
    } catch (error) {
      console.error('Error adding machine:', error);
      alert(error.response?.data?.error || 'Failed to add machine');
    }
  };

  const deleteMachine = async (machineId) => {
    if (!window.confirm('Are you sure you want to delete this machine?')) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/machines/${machineId}`);
      fetchMachines();
    } catch (error) {
      console.error('Error deleting machine:', error);
      alert('Failed to delete machine');
    }
  };

  useEffect(() => {
    fetchMachines();
    // Check status for all machines every 10 seconds
    const interval = setInterval(() => {
      machines.forEach(machine => {
        fetchMachineStatus(machine.id);
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [machines.length]); // Re-run when machines list changes

  const getStatusIcon = (statusType) => {
    switch (statusType) {
      case "online":
        return "●";
      case "offline":
        return "●";
      case "error":
        return "⚠";
      default:
        return "◐";
    }
  };

  return (
    <div className="App">
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        <svg className="theme-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {theme === 'dark' ? (
            <>
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </>
          ) : (
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          )}
        </svg>
      </button>
      <div className="container">
        <h1>DKC Wake-On-Lan</h1>
        
        {!showAddForm ? (
          <>
            <div className="machines-header">
              <h2>Machines</h2>
              <button className="add-button" onClick={() => setShowAddForm(true)}>
                + Add Machine
              </button>
            </div>

            {machines.length === 0 ? (
              <div className="empty-state">
                <p>No machines configured</p>
                <p className="empty-hint">Click "Add Machine" to get started</p>
              </div>
            ) : (
              <div className="machines-list">
                {machines.map((machine) => (
                  <div key={machine.id} className="machine-card">
                    <div className="machine-header">
                      <h3>{machine.name}</h3>
                      <button 
                        className="delete-button" 
                        onClick={() => deleteMachine(machine.id)}
                        title="Delete machine"
                      >
                        ×
                      </button>
                    </div>
                    <div className="machine-info">
                      <div className="info-row">
                        <span className="info-label">MAC:</span>
                        <span className="info-value">{machine.pc_mac}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Internal IP:</span>
                        <span className="info-value">{machine.pc_ip}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Status IP:</span>
                        <span className="info-value">{machine.pc_status_ip}</span>
                      </div>
                    </div>
                    <div className="machine-status">
                      <div className={`status ${machine.online ? 'online' : 'offline'}`}>
                        <span>{getStatusIcon(machine.online ? 'online' : 'offline')}</span>
                        <span>{machine.online ? 'Online' : 'Offline'}</span>
                      </div>
                      <button
                        className="start"
                        onClick={() => startMachine(machine.id)}
                        disabled={loading[machine.id] || machine.online}
                      >
                        {loading[machine.id] ? "Starting..." : "Start"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="add-machine-form">
            <h2>Add Machine</h2>
            <form onSubmit={addMachine}>
              <div className="form-group">
                <label>Machine Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Office PC"
                />
              </div>
              <div className="form-group">
                <label>MAC Address</label>
                <input
                  type="text"
                  value={formData.pc_mac}
                  onChange={(e) => setFormData({ ...formData, pc_mac: e.target.value })}
                  required
                  placeholder="00:11:22:33:44:55"
                />
              </div>
              <div className="form-group">
                <label>Internal IP (for WOL)</label>
                <input
                  type="text"
                  value={formData.pc_ip}
                  onChange={(e) => setFormData({ ...formData, pc_ip: e.target.value })}
                  required
                  placeholder="192.168.100.1"
                />
              </div>
              <div className="form-group">
                <label>Status IP (for ping)</label>
                <input
                  type="text"
                  value={formData.pc_status_ip}
                  onChange={(e) => setFormData({ ...formData, pc_status_ip: e.target.value })}
                  required
                  placeholder="192.168.0.153"
                />
              </div>
              <div className="form-group">
                <label>Broadcast Address</label>
                <input
                  type="text"
                  value={formData.broadcast}
                  onChange={(e) => setFormData({ ...formData, broadcast: e.target.value })}
                  required
                  placeholder="192.168.100.3"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-button">Add Machine</button>
                <button type="button" className="cancel-button" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
