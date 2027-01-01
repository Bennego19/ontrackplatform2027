import React, { useEffect, useState } from 'react';
import DocumentDownloadButton from './DocumentDownloadButton';
import { fetchDocument } from '../services/documentDownload';
import './DocumentViewer.css';

export default function DocumentViewer({ url, title = 'Document', onClose }) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewType, setPreviewType] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    setPreviewUrl('');
    setPreviewType('');
    setError('');

    fetchDocument(url)
      .then(blob => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
        setPreviewType(blob.type.split(';')[0].toLowerCase());
      })
      .catch(failure => {
        if (active) setError(failure.message);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (!url) return null;
  const canPreview = previewType === 'application/pdf' || previewType === 'text/plain' || previewType.startsWith('image/');

  return <div role="dialog" aria-modal="true" aria-label="Document" className="document-viewer">
    <div className="document-viewer__panel">
      <h3>{title}</h3>
      {error && <p role="alert">{error}</p>}
      {!error && !previewUrl && <p>Loading document…</p>}
      {previewUrl && canPreview && <iframe className="document-viewer__preview" src={previewUrl} title={`Preview: ${title}`} />}
      {previewUrl && !canPreview && <p>This file type cannot be previewed here. Download it to open it.</p>}
      <div className="document-viewer__actions">
        <DocumentDownloadButton url={url} />
        <button type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  </div>;
}
