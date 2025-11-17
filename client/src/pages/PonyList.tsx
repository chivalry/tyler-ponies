import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

interface Pony {
  id: number;
  name: string;
  image_url: string | null;
  created_at: string;
}

const PonyList: React.FC = () => {
  const [ponies, setPonies] = useState<Pony[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchPonies = async () => {
    try {
      const response = await api.get('/ponies', {
        params: search ? { search } : {},
      });
      setPonies(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load ponies');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPonies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  if (loading) {
    return <div className="loading">Loading ponies...</div>;
  }

  return (
    <div>
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2>My Ponies</h2>
          <Link to="/ponies/new">
            <button className="btn btn-primary">Add New Pony</button>
          </Link>
        </div>
        <div className="form-group">
          <input
            type="text"
            placeholder="Search ponies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="pony-grid">
        {ponies.map((pony) => (
          <Link
            key={pony.id}
            to={`/ponies/${pony.id}`}
            style={{ textDecoration: 'none' }}
          >
            <div className="pony-card">
              <img
                src={pony.image_url || '/uploads/ponies/default.png'}
                alt={pony.name}
                className="pony-image"
              />
              <div className="pony-info">
                <h3>{pony.name}</h3>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {ponies.length === 0 && (
        <div className="card">
          <p>No ponies found. Add your first pony!</p>
        </div>
      )}
    </div>
  );
};

export default PonyList;
