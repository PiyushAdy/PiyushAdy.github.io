"""Fetch public Codeforces statistics; retain prior snapshot on any failure."""
import json, time, sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.parse import urlencode
ROOT = Path(__file__).resolve().parent.parent
PATH = ROOT / 'coding-stats.json'
HANDLE = 'piyushady125'
def api(method, **params):
    # Conservative pacing between API requests.
    time.sleep(2.2)
    url = 'https://codeforces.com/api/' + method + '?' + urlencode(params)
    with urlopen(Request(url, headers={'User-Agent':'PersonalPortfolioStats/1.0'}), timeout=30) as response:
        data = json.load(response)
    if data.get('status') != 'OK':
        raise RuntimeError(data.get('comment', 'Codeforces error'))
    return data['result']
def refresh():
    user = api('user.info', handles=HANDLE)[0]
    rank = user.get('rank')
    if not isinstance(rank, str) or not rank.strip():
        raise RuntimeError('No Codeforces rank returned')
    return {'handle': HANDLE, 'rank': rank, 'updated_at': datetime.now(timezone.utc).isoformat(timespec='seconds')}
if __name__=='__main__':
    try:
        old=json.loads(PATH.read_text()) if PATH.exists() else {}
        old['codeforces']=refresh()
        tmp=PATH.with_suffix('.tmp');tmp.write_text(json.dumps(old,indent=2)+'\n');tmp.replace(PATH)
        print('Codeforces snapshot refreshed.')
    except Exception as e:
        print(f'Refresh failed; prior snapshot retained: {e}',file=sys.stderr)
        sys.exit(1)
