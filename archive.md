---
layout: page
title: Archive
permalink: /archive/
---
<p class="mag-page-dek">Every article and musing, newest first.</p>
{% for post in site.posts %}
  {% assign y = post.date | date: "%Y" %}
  {% if y != prev %}<h2 class="mag-year">{{ y }}</h2>{% assign prev = y %}{% endif %}
  {%- assign parts = post.title | split: ": " -%}
  <a class="mag-arc" href="{{ post.url | relative_url }}">
    <span class="mag-art">{% if post.thumbnail %}<img src="{{ post.thumbnail | relative_url }}" alt="" loading="lazy" width="640" height="400">{% endif %}</span>
    <span><span class="mag-kick">{{ post.kicker }}</span><b>{{ parts[0] | escape }}</b><span class="mag-meta">{{ post.date | date: "%-d %b" }}</span></span>
  </a>
{% endfor %}
