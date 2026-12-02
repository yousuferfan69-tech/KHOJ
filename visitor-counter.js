(() => {
  const endpoint = 'https://ylmntjauqqmpoteviajr.supabase.co/rest/v1/rpc/khoj_record_visit';
  const publicKey = 'sb_publishable_WEJodXAfRpDq43d6CDOtaQ_i1Zp0H5x';
  const badge = document.createElement('div');
  badge.textContent = 'Visits: loading…';
  badge.setAttribute('aria-live', 'polite');
  badge.style.cssText = 'position:fixed;right:12px;bottom:12px;padding:8px 11px;border:1px solid #e3e8df;border-radius:20px;background:#fff;color:#65736a;font:12px Arial,sans-serif;box-shadow:0 4px 16px #183b2810;z-index:20';
  document.body.append(badge);
  fetch(endpoint, {
    method: 'POST',
    headers: { apikey: publicKey, Authorization: 'Bearer ' + publicKey, 'Content-Type': 'application/json' },
    body: '{}'
  }).then(response => {
    if (!response.ok) throw new Error('Counter setup needed');
    return response.json();
  }).then(count => {
    badge.textContent = 'Visits: ' + Number(count).toLocaleString();
    badge.title = 'Total page visits (not unique people)';
  }).catch(() => {
    badge.textContent = 'Visits unavailable';
    badge.title = 'The visit counter needs its database setup.';
  });
})();