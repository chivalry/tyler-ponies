import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

interface Activity {
  id: number;
  name: string;
  description: string | null;
  is_hobby: boolean;
}

const ActivityList: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_hobby: true,
  });

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const response = await api.get('/activities');
      setActivities(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load activities');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/activities', formData);
      setFormData({
        name: '',
        description: '',
        is_hobby: true,
      });
      setShowForm(false);
      fetchActivities();
    } catch (err) {
      setError('Failed to create activity');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this activity?')) {
      try {
        await api.delete(`/activities/${id}`);
        fetchActivities();
      } catch (err) {
        setError('Failed to delete activity');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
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
          <h2>Activities & Hobbies</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Add Activity'}
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={formData.is_hobby}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      is_hobby: e.target.checked,
                    })
                  }
                />{' '}
                Can be done solo (hobby)
              </label>
            </div>

            <button type="submit" className="btn btn-primary">
              Create Activity
            </button>
          </form>
        </div>
      )}

      <div>
        {activities.map((activity) => (
          <div key={activity.id} className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'start',
              }}
            >
              <div>
                <h3>{activity.name}</h3>
                {activity.description && <p>{activity.description}</p>}
                <small>{activity.is_hobby ? 'Solo hobby' : 'Group activity'}</small>
              </div>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(activity.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {activities.length === 0 && (
        <div className="card">
          <p>No activities yet. Add one above!</p>
        </div>
      )}
    </div>
  );
};

export default ActivityList;
