---
layout: page
title: Archive
permalink: /archive/
---
{% for post in site.posts %}
  {% assign y = post.date | date: "%Y" %}
  {% if y != prev %}<h3>{{ y }}</h3>{% assign prev = y %}{% endif %}
  <p><span style="opacity:.6">{{ post.date | date: "%b %-d" }}</span> &nbsp; <a href="{{ post.url | relative_url }}">{{ post.title }}</a></p>
{% endfor %}
