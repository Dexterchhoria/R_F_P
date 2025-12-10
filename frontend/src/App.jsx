import React, { useState } from 'react';
import './App.css';
import CreateRFP from './components/CreateRFP';
import VendorManagement from './components/VendorManagement';
import SendRFP from './components/SendRFP';
import ProposalComparison from './components/ProposalComparison';

function App() {
  const [activeTab, setActiveTab] = useState('create');

  return (
    <div className="App">
      <div className="header">
        <div className="container">
          <h1>🤖 AI-Powered RFP Management System</h1>
          <p>Streamline your procurement process with intelligent automation</p>
        </div>
      </div>

      <div className="container">
        <div className="nav">
          <button
            className={`nav-button ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            📝 Create RFP
          </button>
          <button
            className={`nav-button ${activeTab === 'vendors' ? 'active' : ''}`}
            onClick={() => setActiveTab('vendors')}
          >
            🏢 Vendors
          </button>
          <button
            className={`nav-button ${activeTab === 'send' ? 'active' : ''}`}
            onClick={() => setActiveTab('send')}
          >
            📤 Send RFP
          </button>
          <button
            className={`nav-button ${activeTab === 'compare' ? 'active' : ''}`}
            onClick={() => setActiveTab('compare')}
          >
            📊 Compare Proposals
          </button>
        </div>

        <div className="content">
          {activeTab === 'create' && <CreateRFP />}
          {activeTab === 'vendors' && <VendorManagement />}
          {activeTab === 'send' && <SendRFP />}
          {activeTab === 'compare' && <ProposalComparison />}
        </div>
      </div>
    </div>
  );
}

export default App;
