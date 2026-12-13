---
layout: default
title: Subscribe
permalink: /subscribe/
description: Get new articles from Articles & Musings by email or in a feed reader.
---
{%- assign feed_url = "/feed.xml" | absolute_url -%}
{%- include page-head.html kicker="Subscribe" title="Get new articles" dek="Every new piece, as soon as it is published. Pick whichever way suits you." -%}

<section class="mag-band sub-page">
  <div class="mag-in"><div class="sub-col">
    {%- if site.newsletter.buttondown and site.newsletter.buttondown != "" %}
    <div class="sub-card">
      <h2>By email</h2>
      <p>One email when something new is published. No spam; unsubscribe any time.</p>
      <form class="subscribe-form" action="https://buttondown.com/api/emails/embed-subscribe/{{ site.newsletter.buttondown }}" method="post" target="_blank">
        <label class="sr-only" for="sub-email">Email address</label>
        <input id="sub-email" type="email" name="email" placeholder="you@example.com" autocomplete="email" required>
        <button type="submit">Subscribe</button>
      </form>
    </div>
    {%- endif %}

    <div class="sub-card">
      <h2>In a feed reader</h2>
      <p>A feed reader collects new articles from the sites you follow in one place, with no account on this site and no email. Choose one to add this site in a click:</p>
      <div class="sub-readers">
        <a class="sub-btn" href="https://feedly.com/i/subscription/feed/{{ feed_url | uri_escape }}" target="_blank" rel="noopener">Feedly</a>
        <a class="sub-btn" href="https://www.inoreader.com/?add_feed={{ feed_url | uri_escape }}" target="_blank" rel="noopener">Inoreader</a>
        <a class="sub-btn" href="https://newsblur.com/?url={{ feed_url | uri_escape }}" target="_blank" rel="noopener">NewsBlur</a>
      </div>
      <p class="sub-small">Using another app (NetNewsWire, Reeder, Thunderbird, Outlook)? Paste this address into it:</p>
      <div class="sub-copy">
        <label class="sr-only" for="feed-url">Feed address</label>
        <input id="feed-url" type="text" value="{{ feed_url }}" readonly>
        <button type="button" class="sub-btn" data-copy-feed><span aria-live="polite">Copy</span></button>
      </div>
    </div>

    <div class="sub-card">
      <h2>Elsewhere</h2>
      <p>Code and data behind the articles are on <a href="https://github.com/{{ site.github_username }}">GitHub</a>. You can also <a href="{{ "/archive/" | relative_url }}">browse every article</a> or <a href="{{ "/search/" | relative_url }}">search</a>.</p>
    </div>
  </div></div>
</section>

<script>
(function () {
  var btn = document.querySelector('[data-copy-feed]'), input = document.getElementById('feed-url');
  if (!btn) return;
  input.addEventListener('focus', function () { input.select(); });
  btn.addEventListener('click', function () {
    var label = btn.querySelector('span');
    function done(ok) { label.textContent = ok ? 'Copied' : 'Press Ctrl+C'; setTimeout(function () { label.textContent = 'Copy'; }, 2000); }
    if (navigator.clipboard) navigator.clipboard.writeText(input.value).then(function () { done(true); }, function () { input.select(); done(false); });
    else { input.select(); try { done(document.execCommand('copy')); } catch (e) { done(false); } }
  });
})();
</script>
