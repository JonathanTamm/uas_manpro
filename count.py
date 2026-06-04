import glob
import re
import os

files = glob.glob(r'd:\kuliah\belajar chill house\sem4\uas\uas_manpro\*.html')
for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
        q_count = len(re.findall(r'class=["\']question["\']', content))
        if q_count > 0:
            print(f'{os.path.basename(f)}: {q_count} questions')
