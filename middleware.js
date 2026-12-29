export default function middleware(request) {
  const SITE_USER = process.env.SITE_USER || 'ashen';
  const SITE_PASS = process.env.SITE_PASS || 'ashenwingsorgg69';
  const auth = request.headers.get('authorization');
  if (auth === 'Basic ' + btoa(`${SITE_USER}:${SITE_PASS}`)) return;
  return new Response('Login required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="aw"' },
  });
}
