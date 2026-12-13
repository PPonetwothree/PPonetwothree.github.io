---
layout: default
title: Search
permalink: /search/
---
{%- include page-head.html kicker="Search" title="Search the site" dek="Every article, searched in full: titles, topics and the text itself." -%}

<section class="mag-band">
  <div class="mag-in">
    <form class="srch-form" action="{{ '/search/' | relative_url }}" method="get" role="search" data-search-page>
      <label class="srch-label" for="srch-page-q">Search articles</label>
      <input id="srch-page-q" class="srch-input" type="search" name="q" placeholder="Try drones, Gwadar, the Quad or YOLO" autocomplete="off" spellcheck="false">
    </form>
    <p class="srch-status" aria-live="polite"></p>
    <ol class="srch-results"></ol>
    <noscript><p class="srch-status">Search needs JavaScript. The <a href="{{ '/archive/' | relative_url }}">archive</a> and <a href="{{ '/tags/' | relative_url }}">tags</a> list every article.</p></noscript>
  </div>
</section>
