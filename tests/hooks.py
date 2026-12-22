"""Inject test-only assertions inside Vite's transformed scene on localhost."""
import os
from pathlib import Path

URL = os.getenv('RECAFCO_TEST_URL', 'http://127.0.0.1:5124/').rstrip('/') + '/'

def inject(page, checks):
    def transform(route):
        response = route.fetch()
        body = response.text().split('//# sourceMappingURL=')[0].rstrip()
        assert 'function startScene(' in body and body.endswith('}')
        route.fulfill(content_type='text/javascript', body=body[:-1]+'\n'+checks+'\n}')
    page.route('**/src/scene.ts*', transform)
