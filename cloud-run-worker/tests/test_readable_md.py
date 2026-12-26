from app.readable_md import markdown_to_readable_markdown


def test_long_paragraph_is_split():
    text = ' '.join(['This is a sentence about readable chunks.'] * 70)
    md = f'# Intro\n\n{text}\n'
    out, payload = markdown_to_readable_markdown(md, 'default')
    assert '# Intro' in out
    assert payload['metrics']['max_paragraph_words'] <= 120


def test_code_fence_preserved():
    code = '```python\ndef hello():\n    print("hello")\n```'
    md = f'Here is code:\n\n{code}\n'
    out, _ = markdown_to_readable_markdown(md, 'default')
    assert code in out


def test_table_preserved():
    table = '| A | B |\n|---|---|\n| one | two |'
    out, _ = markdown_to_readable_markdown(table, 'default')
    assert table in out


def test_no_orphan_heading():
    md = '# Title\n\n' + ' '.join(['word'] * 170) + '\n\n## New Section\n\nBody text.'
    out, payload = markdown_to_readable_markdown(md, 'default')
    assert payload['metrics']['orphan_heading_count'] == 0
    assert '## New Section\n\nBody text.' in out


def test_image_caption_stays_near_image():
    md = '![diagram](diagram.png)\n\nFigure 1. System overview.\n\n' + ' '.join(['word'] * 180)
    out, _ = markdown_to_readable_markdown(md, 'default')
    assert '![diagram](diagram.png)\n\nFigure 1. System overview.' in out


def test_list_intro_stays_with_list():
    md = 'The main points are:\n\n- A\n- B\n- C\n\n' + ' '.join(['word'] * 180)
    out, _ = markdown_to_readable_markdown(md, 'default')
    assert 'The main points are:\n\n- A\n- B\n- C' in out
