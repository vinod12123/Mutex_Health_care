/* Mutex Healthcare Staffing — cookie notice and analytics (Google Analytics 4, Microsoft Clarity).
   Turned on by putting the IDs in MX.SITE.analytics (js/data.js) and running the build. With no IDs this file
   does nothing: no notice, no link, no outside scripts.

   - Nothing is loaded or stored until the visitor clicks Accept.
   - A browser that sends Global Privacy Control (a "do not sell or share" signal) is treated as Decline.
   - The scripts load only after the page has finished loading, so they never slow down the first view.
   - "Cookie settings" in the footer lets a visitor change their mind; declining removes the analytics cookies.
   - MX.track(name, details) records an event, such as a form being sent. Never pass names, emails or text
     a visitor typed. */
(function () {
  'use strict';
  const MX = window.MX || {};
  const ids = (MX.SITE && MX.SITE.analytics) || {};
  const GA = /^G-[A-Z0-9]{4,20}$/.test(ids.ga4 || '') ? ids.ga4 : '';
  const CLARITY = /^[a-z0-9]{6,20}$/.test(ids.clarity || '') ? ids.clarity : '';
  MX.track = () => {};
  if (!GA && !CLARITY) return;

  const KEY = 'mx-consent';
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* storage unavailable */ } };
  const gpc = navigator.globalPrivacyControl === true;

  let loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    const add = (src) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
    if (GA) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA);
      add(`https://www.googletagmanager.com/gtag/js?id=${GA}`);
    }
    if (CLARITY) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      add(`https://www.clarity.ms/tag/${CLARITY}`);
      window.clarity('consent');
    }
    MX.track = (name, details = {}) => {
      if (window.gtag) window.gtag('event', name, details);
      if (window.clarity) window.clarity('event', name);
    };
  }
  /* after the page has loaded, in a quiet moment */
  const later = (fn) => {
    const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1200));
    document.readyState === 'complete' ? go() : window.addEventListener('load', go, { once: true });
  };

  function forget() {
    // remove the analytics cookies for this site and its parent domain
    const host = location.hostname, parts = host.split('.');
    const domains = ['', host, '.' + host, parts.length > 1 ? '.' + parts.slice(-2).join('.') : ''];
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID|ANONCHK|SM)/.test(n))
      .forEach((n) => domains.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}`; }));
  }

  let bar = null;
  function show() {
    if (bar) return bar.querySelector('button').focus();
    bar = document.createElement('section');
    bar.className = 'consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie notice');
    const tools = [GA && 'Google Analytics', CLARITY && 'Microsoft Clarity'].filter(Boolean).join(' and ');
    bar.innerHTML = `<p><b>Cookies for analytics.</b> With your OK we use ${tools} to see how the site is used and improve it. We never sell your information. <a class="text-link" href="privacy#cookies">Privacy policy</a></p>
      <div class="consent-actions"><button class="btn btn-primary btn-sm" type="button" data-consent="yes">Accept</button><button class="btn btn-ghost btn-sm" type="button" data-consent="no">Decline</button></div>`;
    document.body.append(bar);
    document.body.classList.add('has-consent');
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-consent]');
      if (!b) return;
      const was = read();
      save(b.dataset.consent);
      bar.remove(); bar = null; document.body.classList.remove('has-consent');
      if (b.dataset.consent === 'yes') later(load);
      else if (was === 'yes' || loaded) { forget(); location.reload(); } // stop scripts that are already running
    });
  }

  /* footer link to change the choice */
  function footerLink() {
    const list = document.querySelector('.site-footer .footer-grid div:last-child ul');
    if (!list || list.querySelector('[data-consent-open]')) return;
    const li = document.createElement('li');
    li.innerHTML = '<button class="linkish footer-linkish" type="button" data-consent-open>Cookie settings</button>';
    list.append(li);
    li.querySelector('button').addEventListener('click', show);
  }

  const choice = read();
  if (gpc && choice !== 'yes') save('no');
  if (read() === 'yes') later(load);
  else if (!read()) later(show);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', footerLink); else footerLink();
})();
