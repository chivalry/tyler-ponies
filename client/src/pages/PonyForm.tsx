import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

interface PonyFormData {
  name: string;
  image: File | null;
}

const PonyForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<PonyFormData>({
    name: '',
    image: null,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchPony();
    }
    // eslint-disable-next-line
  }, [id]);

  const fetchPony = async () => {
    try {
      const response = await api.get(`/ponies/${id}`);
      setFormData({
        name: response.data.name,
        image: null,
      });
      if (response.data.image_url) {
        setImagePreview(response.data.image_url);
      }
    } catch (err) {
      setError('Failed to load pony');
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let imageUrl = imagePreview;

      // Upload image if new one selected
      if (formData.image) {
        const imageData = new FormData();
        imageData.append('image', formData.image);
        const uploadResponse = await api.post('/upload/pony-image', imageData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        imageUrl = uploadResponse.data.imageUrl;
      }

      const ponyData = {
        name: formData.name,
        image_url: imageUrl,
      };

      if (id) {
        await api.put(`/ponies/${id}`, ponyData);
      } else {
        await api.post('/ponies', ponyData);
      }

      navigate('/');
    } catch (err) {
      setError('Failed to save pony');
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card">
        <Link to={id ? `/ponies/${id}` : '/'}>← Back</Link>
      </div>

      <div className="card">
        <h1>{id ? 'Edit Pony' : 'Add New Pony'}</h1>

        {error && <div className="error">{error}</div>}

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
            <label>Image</label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                style={{
                  width: '200px',
                  marginTop: '1rem',
                  borderRadius: '8px',
                }}
              />
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Pony'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PonyForm;
