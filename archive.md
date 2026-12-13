---
layout: default
title: Archive
permalink: /archive/
---
{%- assign first = site.posts.last.date | date: "%Y" -%}
{%- capture dek %}{{ site.posts.size }} articles and musings since {{ first }}, newest first. Looking for a subject? <a href="{{ '/tags/' | relative_url }}">Browse by topic</a>.{% endcapture -%}
{%- include page-head.html kicker="Archive" title="Every article" dek=dek -%}

<section class="mag-band">
  <div class="mag-in">
  {%- assign years = site.posts | group_by_exp: "p", "p.date | date: '%Y'" -%}
  {%- for y in years %}
    <div class="arc-year">
      <h2 class="arc-y">{{ y.name }}<span>{{ y.items.size }} {% if y.items.size == 1 %}article{% else %}articles{% endif %}</span></h2>
      <div class="arc-list">
      {%- for post in y.items -%}
        {%- assign parts = post.title | split: ": " -%}
        <a class="arc-row" href="{{ post.url | relative_url }}">
          <span class="mag-art">{% if post.thumbnail %}<img src="{{ post.thumbnail | relative_url }}" alt="" loading="lazy" width="640" height="400">{% endif %}</span>
          <span class="arc-text">
            <span class="mag-kick">{{ post.kicker }}</span>
            <span class="arc-title">{{ parts[0] | escape }}</span>
            {%- if parts.size > 1 %}<span class="arc-sub">{{ parts[1] | escape }}</span>{% endif %}
            <span class="mag-meta">{{ post.date | date: "%-d %B" }} · {{ post.content | number_of_words | divided_by: 220 | plus: 1 }} min read</span>
          </span>
        </a>
      {%- endfor -%}
      </div>
    </div>
  {%- endfor %}
  </div>
</section>
