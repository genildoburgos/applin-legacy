import os

driver = "src/content/blog/driver-resume/pt.tsx"
informal = "src/content/blog/informal-work-resume/pt.tsx"

with open(driver, "r", encoding="utf-8") as f:
    d = f.read()
d = d.replace('label: &quot;Informações Adicionais&quot;,', 'label: "Informações Adicionais",')
with open(driver, "w", encoding="utf-8") as f:
    f.write(d)

with open(informal, "r", encoding="utf-8") as f:
    inf = f.read()
# Let's check if there are invalid object properties
inf = inf.replace('label: &quot;bicos soltos&quot;,', 'label: "bicos soltos",')
inf = inf.replace('title: &quot;bicos soltos&quot;,', 'title: "bicos soltos",')
inf = inf.replace('title="Agrupando bicos no currículo"', "title='Agrupando bicos no currículo'")
with open(informal, "w", encoding="utf-8") as f:
    f.write(inf)

