import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import DocumentViewer from './DocumentViewer';

const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

afterEach(() => {
  cleanup();
  localStorage.removeItem('authToken');
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
  vi.unstubAllGlobals();
});

test('previews an authenticated PDF in the document dialog', async () => {
  const blob = new Blob(['guide'], { type: 'application/pdf' });
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, blob: async () => blob });
  vi.stubGlobal('fetch', fetchMock);
  URL.createObjectURL = vi.fn().mockReturnValue('blob:study-guide');
  URL.revokeObjectURL = vi.fn();
  localStorage.setItem('authToken', 'student-token');

  render(<DocumentViewer url="/api/files/507f1f77bcf86cd799439011" title="Study Guide" onClose={() => {}} />);

  expect(await screen.findByTitle('Preview: Study Guide')).toHaveAttribute('src', 'blob:study-guide');
  expect(fetchMock).toHaveBeenCalledWith(
    `${window.location.origin}/api/files/507f1f77bcf86cd799439011?view=true`,
    { headers: { Authorization: 'Bearer student-token' } }
  );
});
