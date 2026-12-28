// Share playground code through the URL: ?code=<base64url of the UTF-8 bytes>.
// The docs page builds these links, and the playground reads them on load.

export function encodeCode(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCode(token) {
  if (!token) return '';
  const base64 = String(token).replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function codeFromUrl(url) {
  try {
    const parsed = new URL(String(url), 'https://example.com');
    const fromQuery = parsed.searchParams.get('code');
    if (fromQuery) return decodeCode(fromQuery);
    const match = String(parsed.hash || '').match(/code=([^&]+)/);
    return match ? decodeCode(match[1]) : '';
  } catch (error) {
    return '';
  }
}
