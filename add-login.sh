#!/usr/bin/env bash
# Adds a username/password popup to the "aw" site (Vercel only).
# The username and password are set in Vercel, not in this file.

git clone https://github.com/devyrpx1m/aw.git aw-site || exit 1
cd aw-site || exit 1

if ls middleware.* src/middleware.* proxy.* src/proxy.* 2>/dev/null; then
  echo "STOP: this repo already has middleware"
  exit 1
fi

cat > middleware.js << 'EOF'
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
EOF

git add middleware.js &&
git commit -m "Add password protection" &&
git push &&
echo "Done. Now add SITE_USER and SITE_PASS in Vercel, then redeploy."
