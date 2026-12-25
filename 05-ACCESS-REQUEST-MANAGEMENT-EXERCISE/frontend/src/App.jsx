import { useEffect, useState } from 'react';
import API from './api';
import './App.css';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');
    const [requests, setRequests] = useState([]);

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [requestForm, setRequestForm] = useState({
        accessType: 'READ',
        resourceName: '',
        reason: ''
    });

    // Check whether user is already logged in
    useEffect(() => {
        API.get('/api/auth/me')
            .then(res => setUser(res.data.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    // Load requests based on role
    const loadRequests = async (currentUser = user) => {
        if (!currentUser) return;

        try {
            const url = currentUser.role === 'APPROVER'
                ? '/api/requests'
                : '/api/requests/my';

            const res = await API.get(url);
            setRequests(res.data.requests);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load requests.');
        }
    };

    useEffect(() => {
        if (user) loadRequests(user);
    }, [user]);

    // Login or register
    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const url = isRegister
                ? '/api/auth/register'
                : '/api/auth/login';

            const res = await API.post(url, form);
            setUser(res.data.user);
            setForm({ name: '', email: '', password: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed.');
        }
    };

    // Logout
    const handleLogout = async () => {
        try {
            await API.post('/api/auth/logout');
        } catch (err) {
            console.log(err);
        }

        setUser(null);
        setRequests([]);
    };

    // Submit access request
    const handleRequest = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await API.post('/api/requests', requestForm);

            setRequestForm({
                accessType: 'READ',
                resourceName: '',
                reason: ''
            });

            await loadRequests(user);
            alert('Request submitted successfully!');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit request.');
        }
    };

    // Approve or reject request
    const handleReview = async (id, action) => {
        setError('');

        try {
            await API.patch(`/api/requests/${id}/${action}`);
            await loadRequests(user);
        } catch (err) {
            setError(err.response?.data?.message || 'Action failed.');
        }
    };

    if (loading) return <h2 className="center">Loading...</h2>;

    // Login and registration screen
    if (!user) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <h1>Access Request Portal</h1>
                    <p>{isRegister ? 'Create your requester account' : 'Welcome back! Please login.'}</p>

                    {error && <p className="error">{error}</p>}

                    <form onSubmit={handleAuth}>
                        {isRegister && (
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        )}

                        <input
                            type="email"
                            placeholder="Email"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            required
                        />

                        <button type="submit">
                            {isRegister ? 'Register' : 'Login'}
                        </button>
                    </form>

                    <p>
                        {isRegister ? 'Already registered?' : "Don't have an account?"}
                        <button
                            className="link-button"
                            onClick={() => {
                                setIsRegister(!isRegister);
                                setError('');
                            }}
                        >
                            {isRegister ? 'Login' : 'Register'}
                        </button>
                    </p>
                </div>
            </div>
        );
    }

    // Main dashboard
    return (
        <div className="dashboard">
            <header>
                <div>
                    <h1>Access Request Portal</h1>
                    <p>Welcome, {user.name} ({user.role})</p>
                </div>
                <button className="logout" onClick={handleLogout}>Logout</button>
            </header>

            {error && <p className="error">{error}</p>}

            {/* REQUESTER DASHBOARD */}
            {user.role === 'REQUESTER' && (
                <>
                    <section className="panel">
                        <h2>Submit Access Request</h2>

                        <form onSubmit={handleRequest}>
                            <label>Access Type</label>
                            <select
                                value={requestForm.accessType}
                                onChange={e => setRequestForm({
                                    ...requestForm,
                                    accessType: e.target.value
                                })}
                            >
                                <option value="READ">Read</option>
                                <option value="WRITE">Write</option>
                                <option value="ADMIN">Admin</option>
                            </select>

                            <label>Resource Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Employee Database"
                                value={requestForm.resourceName}
                                onChange={e => setRequestForm({
                                    ...requestForm,
                                    resourceName: e.target.value
                                })}
                                required
                            />

                            <label>Reason</label>
                            <textarea
                                placeholder="Why do you need access?"
                                value={requestForm.reason}
                                onChange={e => setRequestForm({
                                    ...requestForm,
                                    reason: e.target.value
                                })}
                                required
                            />

                            <button type="submit">Submit Request</button>
                        </form>
                    </section>

                    <section className="panel">
                        <h2>My Requests</h2>
                        <RequestTable requests={requests} />
                        <button onClick={() => loadRequests(user)}>Refresh</button>
                    </section>
                </>
            )}

            {/* APPROVER DASHBOARD */}
            {user.role === 'APPROVER' && (
                <section className="panel">
                    <h2>All Access Requests</h2>
                    <button onClick={() => loadRequests(user)}>Refresh</button>

                    {requests.length === 0 ? (
                        <p>No requests found.</p>
                    ) : (
                        <div className="request-list">
                            {requests.map(request => (
                                <div className="request-card" key={request._id}>
                                    <h3>{request.resourceName}</h3>
                                    <p><strong>Requester:</strong> {request.requester?.name}</p>
                                    <p><strong>Email:</strong> {request.requester?.email}</p>
                                    <p><strong>Access:</strong> {request.accessType}</p>
                                    <p><strong>Reason:</strong> {request.reason}</p>
                                    <p>
                                        <strong>Status:</strong>{' '}
                                        <span className={`status ${request.status}`}>
                                            {request.status}
                                        </span>
                                    </p>

                                    {request.status === 'PENDING' && (
                                        <div className="actions">
                                            <button onClick={() => handleReview(request._id, 'approve')}>
                                                Approve
                                            </button>
                                            <button
                                                className="reject"
                                                onClick={() => handleReview(request._id, 'reject')}
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

// Reusable table for requester
function RequestTable({ requests }) {
    if (requests.length === 0) return <p>You haven't submitted any requests yet.</p>;

    return (
        <div className="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Resource</th>
                        <th>Access Type</th>
                        <th>Status</th>
                        <th>Submitted</th>
                    </tr>
                </thead>
                <tbody>
                    {requests.map(request => (
                        <tr key={request._id}>
                            <td>{request.resourceName}</td>
                            <td>{request.accessType}</td>
                            <td>
                                <span className={`status ${request.status}`}>
                                    {request.status}
                                </span>
                            </td>
                            <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default App;