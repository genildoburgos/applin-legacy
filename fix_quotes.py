import os

files = [
    "src/content/blog/driver-resume/pt.tsx",
    "src/content/blog/informal-work-resume/pt.tsx"
]

for fpath in files:
    with open(fpath, "r", encoding="utf-8") as f:
        content = f.read()

    # Just replace \" with " first if we broke it
    content = content.replace('\\"', '"')

    # Now replace " with &quot; for the specific text ONLY in text nodes, but wait, the easiest way to fix React unescaped entities is using &quot; instead of "
    # For driver-resume:
    content = content.replace('"Informações Adicionais"', '&quot;Informações Adicionais&quot;')
    
    # For informal-work-resume:
    content = content.replace('"bicos soltos"', '&quot;bicos soltos&quot;')
    content = content.replace('"prestação de serviços independentes"', '&quot;prestação de serviços independentes&quot;')
    # There is a heading with "bicos", let's fix it manually
    content = content.replace('Como descrever "bicos" variados e intermitentes', 'Como descrever &quot;bicos&quot; variados e intermitentes')

    with open(fpath, "w", encoding="utf-8") as f:
        f.write(content)

