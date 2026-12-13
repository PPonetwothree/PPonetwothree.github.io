---
layout: default
title: Tags
permalink: /tags/
---
{%- assign tags = site.tags | sort -%}
{%- capture dek %}{{ tags.size }} topics across {{ site.posts.size }} articles. Pick one to jump to its list.{% endcapture -%}
{%- include page-head.html kicker="Tags" title="Browse by topic" dek=dek -%}

<section class="mag-band">
  <div class="mag-in">
    <nav class="tag-index" aria-label="All tags">
      {%- for t in tags -%}
      <a href="#{{ t[0] | slugify }}"{% if t[1].size >= 4 %} class="tag-big"{% endif %}>{{ t[0] }}<span>{{ t[1].size }}</span></a>
      {%- endfor -%}
    </nav>
  </div>
</section>

<section class="mag-band">
  <div class="mag-in tag-cols">
    {%- for t in tags %}
    <section class="tag-block" id="{{ t[0] | slugify }}">
      <h2>{{ t[0] }}<span>{{ t[1].size }}</span></h2>
      <ul>
        {%- for post in t[1] -%}
        {%- assign parts = post.title | split: ": " -%}
        <li><a href="{{ post.url | relative_url }}">{{ parts[0] | escape }}</a><span>{{ post.date | date: "%b %Y" }}</span></li>
        {%- endfor -%}
      </ul>
    </section>
    {%- endfor %}
  </div>
</section>
