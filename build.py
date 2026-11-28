# בונה את index.html מקבצי המקור: python3 build.py
h=open('src/app.html',encoding='utf8').read()
m=open('vendor/mp4-muxer.js',encoding='utf8').read()
j=open('src/app.js',encoding='utf8').read()
assert '</script' not in m and '</script' not in j
open('index.html','w',encoding='utf8').write(h.replace('/*__MP4MUXER__*/',m).replace('/*__APP__*/',j))
