export default function middleware(request) {
  const { SITE_USER, SITE_PASS } = process.env;
  const auth = request.headers.get('authorization');
  if (SITE_USER && SITE_PASS &&
      auth === 'Basic ' + btoa(`${SITE_USER}:${SITE_PASS}`)) return;
  return new Response('Login required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="aw"' },
  });
}
