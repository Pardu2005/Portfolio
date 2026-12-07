import urllib.request
h = urllib.request.urlopen('http://localhost:8000', timeout=3).read()
print('Internships 3:', b'data-count="3"' in h)
print('Skill Categories:', b'Skill Categories' in h)
print('Python Full Stack:', b'Python Full Stack' in h)
print('NxtWave:', b'NxtWave' in h)
print('GenAI:', b'GenAI' in h)