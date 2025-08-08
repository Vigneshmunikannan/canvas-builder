import React, { useState } from 'react';
import axios from 'axios';

export default function ImageUploader({ onUpload, disabled }) {
  const [error, setError] = useState(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file.');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await axios.post('http://localhost:5000/api/canvas/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onUpload({ src: `data:${res.data.mimeType};base64,${res.data.imageData}` });
    } catch (err) {
      setError('Failed to upload image.');
    }
  };

  return (
    <div className="image-uploader">
      <input type="file" accept="image/*" onChange={handleUpload} disabled={disabled} />
      {error && <div className="error">{error}</div>}
    </div>
  );
}
