---
layout: page
title: Tags
permalink: /tags/
---
{% assign tags = site.tags | sort %}
<p>{% for t in tags %}<a href="#{{ t[0] | slugify }}">#{{ t[0] }}</a> ({{ t[1].size }}) &nbsp; {% endfor %}</p>
{% for t in tags %}
<h3 id="{{ t[0] | slugify }}">#{{ t[0] }}</h3>
<ul>{% for post in t[1] %}<li><a href="{{ post.url | relative_url }}">{{ post.title }}</a> <span style="opacity:.6">· {{ post.date | date: "%b %-d, %Y" }}</span></li>{% endfor %}</ul>
{% endfor %}
