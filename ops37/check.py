"""Run only on the synthetic local migration fixture (WebKit, English). Creates a worklog."""
from playwright.sync_api import sync_playwright
from uuid import uuid4
from os import environ

issue = environ.get("PLAN_DEMO_ISSUE", "DEMO-1")

base = 'http://127.0.0.1:37191'
marker = uuid4().hex[:8]
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    page = browser.new_page(locale='en-US', viewport={'width':1360,'height':920})
    page.set_default_timeout(20000)
    page.goto(base + '/login')
    page.wait_for_timeout(2000)
    page.get_by_role('textbox').first.fill('demo@example.org')
    password = page.locator('input[type=password]')
    password.fill(environ['PLAN_DEMO_PASSWORD'])
    password.press('Enter')
    page.wait_for_url(base + '/demo**')
    page.goto(base + '/demo/dev/issue/' + issue)
    for _ in range(6):
        page.wait_for_timeout(900)
        page.get_by_text('Got it', exact=True).evaluate_all('es=>es.forEach(e=>e.click())')
        if page.get_by_role('dialog').filter(has_text='Audit log').count():
            page.keyboard.press('Escape')
        decline = page.get_by_text('No thanks', exact=True)
        if decline.is_visible():
            decline.click()
    page.locator('button[aria-label="Add"]').last.click()
    page.get_by_placeholder('1h 30m').fill('23m')
    note = page.get_by_placeholder('What the time went into')
    note.fill(marker)
    note.press('Enter')
    assert note.input_value() == marker + '\n'
    note.press_sequentially('Second')
    note.press('Control+Enter')
    row = page.get_by_text(marker + ' Second', exact=True)
    row.wait_for()
    page.reload()
    row.wait_for()
    row.hover()
    row.locator('..').get_by_label('Change this entry').click()
    assert note.input_value() == marker + '\nSecond'
    note.fill(marker)
    note.press('Enter')
    word = 'long-word-' + 'x'*95
    note.press_sequentially(word)
    note.press('Meta+Enter')
    done = page.get_by_text(marker + ' ' + word, exact=True)
    done.wait_for()
    page.reload()
    done.wait_for()
    assert done.inner_text() == marker + '\n' + word
    assert done.evaluate('e=>e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight')
    for path in ['/dev/issue/' + issue, '/issue/1']:
        page.goto(base + path)
        done.wait_for()
    print('WebKit: login, multiline create/edit, reload, wrap and legacy links OK')
    browser.close()
