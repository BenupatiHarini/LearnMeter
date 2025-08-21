import { useEffect, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const helloWorldApi = async () => {
    try {
      const response = await axios.get(`${API}/`);
      console.log(response.data.message);
    } catch (e) {
      console.error(e, `errored out requesting / api`);
    }
  };

  useEffect(() => {
    helloWorldApi();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <img 
              src="https://avatars.githubusercontent.com/in/1201222?s=120&u=2686cf91179bbafbc7a71bfbc43004cf9ae1acea&v=4" 
              alt="Emergent Logo"
              className="w-16 h-16 rounded-lg shadow-lg"
            />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">📊 Learn Meter</h1>
          <p className="text-xl text-gray-600 mb-8">Meeting Engagement Tracker</p>
          <div className="flex justify-center gap-4">
            <Link 
              to="/dashboard" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              View Dashboard
            </Link>
            <a 
              href="#installation" 
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Install Extension
            </a>
          </div>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-2xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">Real-time Tracking</h3>
            <p className="text-gray-600">Monitor engagement across Zoom, Teams, Google Meet, and Webex</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-2xl mb-4">📈</div>
            <h3 className="text-xl font-semibold mb-2">Smart Analytics</h3>
            <p className="text-gray-600">Calculate engagement scores based on activity patterns</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-2xl mb-4">💾</div>
            <h3 className="text-xl font-semibold mb-2">Data Export</h3>
            <p className="text-gray-600">Export engagement data for analysis and reporting</p>
          </div>
        </div>

        <div id="installation" className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6">Browser Extension Installation</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Chrome Installation</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Open Chrome and go to <code className="bg-gray-100 px-2 py-1 rounded">chrome://extensions/</code></li>
                <li>Enable "Developer mode" in the top right</li>
                <li>Click "Load unpacked" and select the extension folder</li>
                <li>The Learn Meter icon should appear in your toolbar</li>
              </ol>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">How to Use</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Join a meeting on any supported platform</li>
                <li>The extension automatically starts tracking</li>
                <li>Click the extension icon to view live metrics</li>
                <li>Export data anytime for analysis</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [engagementData, setEngagementData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlatform, setSelectedPlatform] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dataResponse, summaryResponse] = await Promise.all([
        axios.get(`${API}/browser-data?limit=50${selectedPlatform ? `&platform=${selectedPlatform}` : ''}`),
        axios.get(`${API}/engagement-summary${selectedPlatform ? `?platform=${selectedPlatform}` : ''}`)
      ]);
      
      setEngagementData(dataResponse.data);
      setSummary(summaryResponse.data.summary);
    } catch (error) {
      console.error('Failed to fetch engagement data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedPlatform]);

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getEngagementColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading engagement data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📊 Engagement Dashboard</h1>
            <p className="text-gray-600">Real-time meeting engagement analytics</p>
          </div>
          <div className="flex gap-4">
            <Link 
              to="/" 
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              ← Back to Home
            </Link>
            <select 
              value={selectedPlatform} 
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Platforms</option>
              <option value="Zoom">Zoom</option>
              <option value="Microsoft Teams">Microsoft Teams</option>
              <option value="Google Meet">Google Meet</option>
              <option value="Webex">Webex</option>
            </select>
          </div>
        </div>

        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-2xl font-bold text-blue-600 mb-2">{summary.totalRecords}</div>
              <div className="text-gray-600">Total Sessions</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-2xl font-bold text-green-600 mb-2">{summary.averageEngagement}%</div>
              <div className="text-gray-600">Avg Engagement</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-2xl font-bold text-purple-600 mb-2">{summary.averageMouseActivity}</div>
              <div className="text-gray-600">Avg Mouse Activity</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-2xl font-bold text-orange-600 mb-2">{summary.activeSessionPercentage}%</div>
              <div className="text-gray-600">Active Sessions</div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-6">Recent Engagement Data</h2>
          {engagementData.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Data Available</h3>
              <p className="text-gray-600 mb-4">Install the browser extension and join a meeting to start tracking engagement.</p>
              <Link 
                to="/" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Started
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participant</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Platform</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Engagement</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {engagementData.map((data, index) => (
                    <tr key={data.id || index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {data.participantId.split('_')[1]}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {data.platform}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getEngagementColor(data.engagementScore)}`}>
                          {data.engagementScore}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <div>Mouse: {data.mouseActivity}</div>
                        <div>Keyboard: {data.keyboardActivity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <div className="flex flex-col space-y-1">
                          {data.isTabActive && <span className="text-green-600">• Active</span>}
                          {data.microphoneOn && <span className="text-blue-600">🎤 Mic On</span>}
                          {data.cameraOn && <span className="text-purple-600">📹 Cam On</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatTimestamp(data.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />}>
            <Route index element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
