"""Join FINDR's panel packs to exact-model catalogue links; no network or UI changes."""
import argparse
import csv
import json
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

OPERATOR = {'user-guide', 'user', 'programming', 'troubleshooting'}
SUPPLEMENTAL = {'installation', 'reference', 'quick-start'}
# Only explicit existing trainer matches, never whole brands.
EXISTING_FIRE = {
    'gent-nano', 'gent-vigilon-4-6-loop', 'c-tec-cfp-standard', 'kentec-sigma-cp',
    'c-tec-xfp-16-zone', 'c-tec-xfp-32-zone', 'fike-twinflexpro2',
    'tyco-minerva-mx', 'tyco-minerva-mx2',
}


def has_catalogue_pdf_link(record):
    try:
        url = urlsplit(record.get('url') or '')
        return url.scheme in {'http', 'https'} and bool(url.hostname)
    except ValueError:
        return False


def audit(data_dir):
    def read(name):
        return json.loads((data_dir / f'{name}.json').read_text(encoding='utf-8'))
    packs = read('packs')
    panels = {p['id']: p for p in read('panels')}
    catalogue = read('catalogue')
    docs = {r['id']: r for r in catalogue['records']}
    profiles = read('practice')['profiles']
    existing = EXISTING_FIRE | {'menvier-m750-m800-m800id'} | {
        i for p in profiles for i in p['panelIds']}
    categories = Counter()
    models, results = [], []
    all_ids = set()
    missing_panels = {pid for pack in packs for pid in pack['panel_ids'] if pid not in panels}
    if missing_panels:
        raise ValueError(f'Unknown panel IDs: {sorted(missing_panels)}')
    for pack in sorted(packs, key=lambda p: (p['title'].casefold(), p['id'])):
        counts = Counter()
        for pid in sorted(set(pack['panel_ids'])):
            p = panels[pid]
            # A brand-level pack record alone is not evidence for a particular keypad.
            exact = [docs[i] for i in p['record_ids'] if i in docs and has_catalogue_pdf_link(docs[i])]
            operator = [r for r in exact if r.get('type') in OPERATOR]
            supplemental = [r for r in exact if r.get('type') in SUPPLEMENTAL]
            if pid in existing:
                status = 'existing trainer match (keep unchanged)'
            elif operator and p.get('image'):
                status = 'operator/programming PDF candidate'
            elif supplemental or operator:
                status = 'check supplementary sources or fascia'
            else:
                status = 'no model-linked operational PDF'
            counts[status] += 1
            if pid not in all_ids:
                categories[status] += 1
            all_ids.add(pid)
            models.append({
                'pack_id':pack['id'], 'category':p['category'], 'model_id':pid, 'model':p['model'],
                'status':status, 'photo':p.get('image',''),
                'operator_record_ids':' '.join(r['id'] for r in operator),
                'supplemental_record_ids':' '.join(r['id'] for r in supplemental),
                'first_operator_link':operator[0]['url'] if operator else '',
            })
        results.append({
            'pack_id':pack['id'], 'pack':pack['title'], 'category':pack['category'],
            'models':len(set(pack['panel_ids'])), 'catalogue_records':len(set(pack['record_ids'])),
            'linked_pdfs':sum(i in docs and has_catalogue_pdf_link(docs[i]) for i in set(pack['record_ids'])),
            'existing_matches':counts['existing trainer match (keep unchanged)'],
            'operator_pdf_candidates':counts['operator/programming PDF candidate'],
            'supplementary_review':counts['check supplementary sources or fascia'],
            'no_operational_pdf':counts['no model-linked operational PDF'],
        })
    queue = [docs[i] for row in models if row['status'] == 'operator/programming PDF candidate'
        for i in row['operator_record_ids'].split()]
    unique = {r.get('sha256') or urlsplit(r['url'])._replace(fragment='').geturl() for r in queue}
    return models, results, dict(categories), catalogue.get('commit'), len(queue), len(unique)


def write_csv(path, rows):
    def safe(value):
        return "'" + value if isinstance(value, str) and value.startswith(('=', '+', '-', '@', '\r', '\t')) else value
    with path.open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows({key:safe(value) for key,value in row.items()} for row in rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data-dir', type=Path,
        default=Path(__file__).resolve().parents[1] / 'public/app/data')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    models, packs, counts, revision, links, unique = audit(args.data_dir)
    write_csv(args.output / 'packs.csv', packs)
    write_csv(args.output / 'models.csv', models)
    print(json.dumps({'source_archive_commit':revision, 'packs':len(packs),
        'unique_models':sum(counts.values()), 'candidate_document_links':links,
        'distinct_candidate_documents':unique, 'status':counts}, indent=2))


if __name__ == '__main__':
    main()
