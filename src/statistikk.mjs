// Kun publiserte sider. Ingen måling i innebygde forhåndsvisninger.
export function kanMaale(url, topp, personvern) {
  return url.origin === 'https://www.morothon.no' && topp && !personvern &&
    !url.searchParams.has('utkast') && !url.pathname.startsWith('/admin')
}

export function startStatistikk() {
  if (!kanMaale(new URL(location.href), window.self === window.top,
      navigator.globalPrivacyControl || navigator.doNotTrack === '1')) return
  const script = document.createElement('script')
  script.type = 'module'
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.dataset.cfBeacon = JSON.stringify({
    token: 'db26ca80eef646729741522b8bbd70ed',
    spa: false
  })
  document.head.append(script)
}
