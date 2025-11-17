import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

interface Activity {
  id: number;
  name: string;
}

interface Friend {
  id: number;
  name: string;
}

interface SharedActivity {
  id: number;
  partner_name: string;
  activity_description: string;
}

interface PonyDetails {
  id: number;
  name: string;
  image_url: string | null;
  activities: Activity[];
  friends: Friend[];
  shared_activities: SharedActivity[];
}

const PonyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pony, setPony] = useState<PonyDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPony();
    // eslint-disable-next-line
  }, [id]);

  const fetchPony = async () => {
    try {
      const response = await api.get(`/ponies/${id}`);
      setPony(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load pony details');
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/ponies/${id}`);
        navigate('/');
      } catch (err) {
        setError('Failed to delete pony');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!pony) {
    return <div className="error">Pony not found</div>;
  }

  return (
    <div>
      <div className="card">
        <Link to="/">← Back to Ponies</Link>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        <div
          style={{
            display: 'flex',
            gap: '2rem',
            alignItems: 'start',
          }}
        >
          <img
            src={pony.image_url || '/uploads/ponies/default.png'}
            alt={pony.name}
            style={{
              width: '300px',
              height: '300px',
              objectFit: 'cover',
              borderRadius: '8px',
            }}
          />
          <div style={{ flex: 1 }}>
            <h1>{pony.name}</h1>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to={`/ponies/${id}/edit`}>
                <button className="btn btn-primary">Edit</button>
              </Link>
              <button className="btn btn-danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Activities & Hobbies</h2>
        {pony.activities.length > 0 ? (
          <ul>
            {pony.activities.map((activity) => (
              <li key={activity.id}>{activity.name}</li>
            ))}
          </ul>
        ) : (
          <p>No activities yet</p>
        )}
      </div>

      <div className="card">
        <h2>Friends</h2>
        {pony.friends.length > 0 ? (
          <ul>
            {pony.friends.map((friend) => (
              <li key={friend.id}>
                <Link to={`/ponies/${friend.id}`}>{friend.name}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>No friends yet</p>
        )}
      </div>

      <div className="card">
        <h2>Shared Activities</h2>
        {pony.shared_activities.length > 0 ? (
          <ul>
            {pony.shared_activities.map((sa) => (
              <li key={sa.id}>
                {sa.activity_description} with {sa.partner_name}
              </li>
            ))}
          </ul>
        ) : (
          <p>No shared activities yet</p>
        )}
      </div>
    </div>
  );
};

export default PonyDetail;
