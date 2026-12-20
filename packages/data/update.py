import json
from pathlib import Path
from urllib.request import Request, urlopen

API_URL = 'https://motivational-spark-api.vercel.app/api/quotes'
OUTPUT_PATH = Path(__file__).resolve().parents[2] / 'libs' / 'calendar' / 'src' / 'quotes.json'


def fetch_quotes() -> list[dict[str, str]]:
    request = Request(
        API_URL,
        headers={'User-Agent': 'open-tear-off-calendar-data/0.1'}
    )
    with urlopen(request, timeout=30) as response:
        payload = json.load(response)

    if not isinstance(payload, list):
        raise TypeError('Expected the quotes endpoint to return a list')

    for index, item in enumerate(payload):
        if (
            not isinstance(item, dict)
            or not isinstance(item.get('author'), str)
            or not isinstance(item.get('quote'), str)
        ):
            raise TypeError(f'Invalid quote at index {index}')

    return payload


def main() -> None:
    quotes = fetch_quotes()
    OUTPUT_PATH.write_text(
        json.dumps(quotes, ensure_ascii=False, indent=2) + '\n',
        encoding='utf-8'
    )
    print(f'Wrote {len(quotes)} quotes to {OUTPUT_PATH}')


if __name__ == '__main__':
    main()
