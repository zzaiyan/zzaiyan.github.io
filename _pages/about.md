---
permalink: /
title: ""
excerpt: ""
author_profile: false
single_column: true
redirect_from:
  - /about/
  - /about.html
---

<span class='anchor' id='about-me'></span>

<div class="about-section">
<div class="about-section__profile">
{% include author-profile.html %}
</div>
<div class="about-section__content">

<div class="lang-en" markdown="1">

👋 Hi there! I am Zaiyan Zhang (张再筵), currently pursuing an M.E. degree in Photogrammetry and Remote Sensing at [Wuhan University](https://www.whu.edu.cn/) under the direction of Prof. [Qiangqiang Yuan (袁强强)](https://scholar.google.com/citations?user=aItnA-sAAAAJ), [Jie Li (李杰)](https://scholar.google.com/citations?user=W4VvnDMAAAAJ) and [Liangpei Zhang (张良培)](https://scholar.google.com/citations?user=yFEl8hcAAAAJ). I am also a Research Intern at the AI4Science Center of [Shanghai AI Laboratory](https://www.shlab.org.cn/), working with Dr. [Hao Chen (陈浩)](https://justchenhao.github.io). Prior to this, I obtained a B.E. degree in Data Science and Big Data Technology at [China University of Geosciences](https://www.cug.edu.cn/) in 2025. {% include google-scholar-badge.html inline=true %}

🔍 My research focuses on AI for Earth observation: Restoration → Understanding → Prediction.

- **<span class="research-purple">Image Restoration</span>**: Cloud Removal, Time Series Reconstruction, All-in-One Restoration.
- **<span class="research-blue">Open-World Understanding</span>**: Vision-Language Models, Geospatial Reasoning, Self-Improving Agents.
- **<span class="research-teal">Spatiotemporal Generation</span>**: Generative AI, Earth System Forecasting, World Models.

🤝 I welcome collaboration and networking opportunities. Feel free to contact me via email {[1@zzaiyan.com](mailto:1@zzaiyan.com), [zzaiyan@whu.edu.cn](mailto:zzaiyan@whu.edu.cn)}!

</div>

<div class="lang-zh" markdown="1">

👋 大家好！我是张再筵，目前在[武汉大学](https://www.whu.edu.cn/)攻读摄影测量与遥感专业硕士学位，师从[袁强强](https://scholar.google.com/citations?user=aItnA-sAAAAJ)、[李杰](https://scholar.google.com/citations?user=W4VvnDMAAAAJ)与[张良培](https://scholar.google.com/citations?user=yFEl8hcAAAAJ)教授。我同时也在[上海人工智能实验室](https://www.shlab.org.cn/) AI4Science 中心担任研究实习生，与[陈浩](https://justchenhao.github.io)博士合作。此前，我于2025年在[中国地质大学（武汉）](https://www.cug.edu.cn/)获得数据科学与大数据技术专业学士学位。 {% include google-scholar-badge.html inline=true %}

🔍 我围绕「复原 → 理解 → 预测」这条主线，研究人工智能在地球观测中的应用。

- **<span class="research-purple">图像复原</span>**：去云、时序重建、一体化图像复原。
- **<span class="research-blue">开放世界理解</span>**：视觉语言模型、地理空间推理、自改进智能体。
- **<span class="research-teal">时空生成</span>**：生成式 AI、地球系统预测、世界模型。

🤝 欢迎合作与交流！您可以通过邮箱 {[1@zzaiyan.com](mailto:1@zzaiyan.com), [zzaiyan@whu.edu.cn](mailto:zzaiyan@whu.edu.cn)} 联系我。

</div>

<div class="job-callout">
<span class="job-callout__marker" aria-hidden="true"></span>
<div>
<strong><span class="lang-en">Seeking PhD Opportunities for Fall 2028</span><span class="lang-zh">寻找 2028 年秋季入学的博士机会</span></strong>
<p class="lang-en">I am looking for a PhD position in Computer Science, Artificial Intelligence, or Remote Sensing. Feel free to get in touch.</p>
<p class="lang-zh">我正在寻找计算机科学、人工智能或遥感方向的博士机会，欢迎与我联系。</p>
</div>
</div>

</div>
</div>

<h2 id="news"><img class="section-icon" src="{{ '/theme/icons/news.svg' | relative_url }}" alt=""> <span class="lang-en">News</span><span class="lang-zh">新闻动态</span></h2>

{% include news.html %}

<h2 id="publications"><img class="section-icon" src="{{ '/theme/icons/publications.svg' | relative_url }}" alt=""> <span class="lang-en">Selected Publications</span><span class="lang-zh">代表性论文</span></h2>

{% include publications.html %}

<h2 id="education"><img class="section-icon" src="{{ '/theme/icons/education.svg' | relative_url }}" alt=""> <span class="lang-en">Education</span><span class="lang-zh">教育经历</span></h2>

{% include experience.html items=site.data.education type="education" %}

<h2 id="internship"><img class="section-icon" src="{{ '/theme/icons/internship.svg' | relative_url }}" alt=""> <span class="lang-en">Internship</span><span class="lang-zh">实习经历</span></h2>

{% include experience.html items=site.data.internship type="internship" %}

<h2 id="honors"><img class="section-icon" src="{{ '/theme/icons/honors.svg' | relative_url }}" alt=""> <span class="lang-en">Honors and Awards</span><span class="lang-zh">荣誉奖项</span></h2>

{% include honors.html %}

<h2 id="services"><img class="section-icon" src="{{ '/theme/icons/services.svg' | relative_url }}" alt=""> <span class="lang-en">Services</span><span class="lang-zh">学术服务</span></h2>

{% include services.html %}

<h2 id="misc"><img class="section-icon" src="{{ '/theme/icons/misc.svg' | relative_url }}" alt=""> <span class="lang-en">Misc</span><span class="lang-zh">其他</span></h2>

{% include misc.html %}
