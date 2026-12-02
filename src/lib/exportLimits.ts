import { supabase } from '../supabaseClient';

export const FREE_MAX_SECONDS = 300; // 5 minutes
export const FREE_EXPORTS_PER_MONTH = 3;

export function getMediaDurationSeconds(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const media = document.createElement('audio');
    media.preload = 'metadata';
    media.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(media.duration);
    };
    media.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this file'));
    };
    media.src = url;
  });
}

export async function checkExportAllowed(file: File, isPaid: boolean): Promise<void> {
  if (!isPaid) {
    const seconds = await getMediaDurationSeconds(file);
    if (seconds > FREE_MAX_SECONDS) {
      throw new Error('The free plan allows exports up to 5 minutes. Upgrade for longer files.');
    }
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('Log in first');

  const res = await fetch('/api/record-export', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Export not allowed');
}