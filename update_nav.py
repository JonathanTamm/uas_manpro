import os
import re

dir_path = r'd:\kuliah\belajar chill house\sem4\uas\uas_manpro'

files = [
    'index.html',
    'materi-komunikasi-stakeholder.html',
    'materi-risiko-pengadaan.html',
    'materi-executing.html',
    'materi-monitoring.html',
    'materi-closing.html',
    'simulasi-uas.html'
]

nav_structure = {
    'index.html': [],
    'materi-komunikasi-stakeholder.html': [
        {'title': 'Topik 10A', 'link': None, 'active': True},
        {'title': 'Topik 10B →', 'link': 'materi-risiko-pengadaan.html'}
    ],
    'materi-risiko-pengadaan.html': [
        {'title': '← Topik 10A', 'link': 'materi-komunikasi-stakeholder.html'},
        {'title': 'Topik 10B', 'link': None, 'active': True},
        {'title': 'Topik 11 →', 'link': 'materi-executing.html'}
    ],
    'materi-executing.html': [
        {'title': '← Topik 10B', 'link': 'materi-risiko-pengadaan.html'},
        {'title': 'Topik 11', 'link': None, 'active': True},
        {'title': 'Topik 12 →', 'link': 'materi-monitoring.html'}
    ],
    'materi-monitoring.html': [
        {'title': '← Topik 11', 'link': 'materi-executing.html'},
        {'title': 'Topik 12', 'link': None, 'active': True},
        {'title': 'Topik 13 →', 'link': 'materi-closing.html'}
    ],
    'materi-closing.html': [
        {'title': '← Topik 12', 'link': 'materi-monitoring.html'},
        {'title': 'Topik 13', 'link': None, 'active': True},
        {'title': 'Simulasi UAS →', 'link': 'simulasi-uas.html'}
    ],
    'simulasi-uas.html': [
        {'title': '← Topik 13', 'link': 'materi-closing.html'},
        {'title': 'Simulasi UAS', 'link': None, 'active': True}
    ]
}

for fname in files:
    path = os.path.join(dir_path, fname)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 1. Remove the old btn-back
    content = re.sub(r'<a href="index\.html" class="btn btn-back">[^<]+</a>', '', content)
    
    # 2. Add the nav if not present
    if '<nav class="sticky-nav">' not in content:
        nav_html = '<nav class="sticky-nav">\n    <div class="nav-links">\n        <a href="index.html">🏠 Home</a>'
        
        items = nav_structure[fname]
        for item in items:
            nav_html += '\n        <span class="sep">/</span>\n'
            if item.get('active'):
                nav_html += f'        <a class="active">{item["title"]}</a>'
            else:
                nav_html += f'        <a href="{item["link"]}">{item["title"]}</a>'
        
        nav_html += '\n    </div>\n    <div class="nav-brand">✨ Made by Chill House</div>\n</nav>'
        
        # Inject right after <body>
        content = content.replace('<body>', '<body>\n' + nav_html)
        
    # 3. Fix the reset button class and onclick
    # First we clean up any old onclick on the reset-btn
    content = re.sub(r'(<button[^>]*id="reset-btn"[^>]*)onclick="[^"]*"([^>]*>)', r'\1\2', content)
    
    # Change class="btn btn-back" to class="btn btn-secondary" for reset-btn
    content = content.replace('class="btn btn-back" id="reset-btn"', 'class="btn btn-secondary" id="reset-btn"')
    
    # Now add the correct onclick
    if fname == 'simulasi-uas.html':
        content = content.replace('id="reset-btn"', 'id="reset-btn" onclick="resetQuiz(true)"')
    else:
        content = content.replace('id="reset-btn"', 'id="reset-btn" onclick="resetQuiz(false)"')
        
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

print('Done!')
