"""Confere os exemplos numéricos do plano. Usa apenas a biblioteca padrão."""
from collections import Counter
import csv
from decimal import Decimal as D
import json
from pathlib import Path
import statistics
import unittest

ROOT = Path(__file__).resolve().parents[1] / 'docs' / 'caso'
def load(name):
    with (ROOT / (name+'.csv')).open(encoding='utf-8',newline='') as f:
        return list(csv.DictReader(f))

orders,items,payments,runs = (load(s) for s in ['orders','items','payments','runs'])
events = [json.loads(line) for line in (ROOT/'events.jsonl').read_text().splitlines()]
eligible = [x for x in orders if x['canceled']=='0']
def totals(rows,col):
    d=Counter()
    for x in rows:
        d[x[col][:7]]+=D(x['amount_brl'])
    return dict(d)

def replay(messages):
    state={}
    conflicts=set()
    for evt in messages:
        key=evt['id']
        record=(evt['version'],evt['op'],evt.get('amount_brl'))
        if key not in state or record[0]>state[key][0]:
            state[key]=record
        elif record[0]==state[key][0] and record!=state[key]:
            conflicts.add((key,record))
    return state,conflicts

class Farol(unittest.TestCase):
    def test_delivery(self):
        self.assertEqual(len(orders),8)
        self.assertEqual(len(set(x['order_id'] for x in orders)),8)
        self.assertEqual(Counter(x['store_id'] for x in eligible),{'007':4,'7':3})
        for corrected in [False,True]:
            rows=[dict(x,delivered_on='2026-02-08') if corrected and x['order_id']=='1007' else x for x in eligible]
            delivered=[x for x in rows if x['delivered_on']]
            ontime=[x for x in delivered if x['delivered_on']<=x['due_on']]
            self.assertEqual((len(rows),len(delivered),len(ontime)),(7,6 if corrected else 5,4))
        self.assertEqual([statistics.mean([1,2,2,3,n]) for n in (42,92)],[10,20])
    def test_fanout(self):
        self.assertEqual(len({(x['order_id'],x['line_id']) for x in items}),len(items))
        self.assertEqual(sum(D(o['amount_brl']) for o in orders[:2]),200)
        self.assertEqual(sum(D(o['amount_brl']) for o in orders[:2] for i in items if i['order_id']==o['order_id']),320)
        for o in orders:
            self.assertEqual(D(o['amount_brl']),sum(D(i['amount_brl']) for i in items if i['order_id']==o['order_id']))
    def test_close(self):
        self.assertEqual(totals(eligible,'ordered_on'),{'2026-01':200,'2026-02':450})
        self.assertEqual(totals(payments,'posted_on'),{'2026-01':120,'2026-02':510})
        self.assertEqual(sum(D(x['amount_brl']) for x in payments if x['event_id']!='E09'),650)
        self.assertEqual(sum(D(x['amount_brl']) for x in payments),630)
        ref={e['event_id']:D(e['amount_brl']) for e in payments}
        corrupt={**ref,'E01':ref['E01']+10,'E02':ref['E02']-10}
        self.assertEqual(sum(corrupt.values()),sum(ref.values()))
        self.assertEqual([k for k in corrupt if corrupt[k]!=ref[k]],['E01','E02'])
    def test_replay(self):
        self.assertEqual(Counter(e['batch'] for e in events),{'A':3,'B':5})
        state,_=replay(events[:3])
        self.assertEqual(sum(v[2] for v in state.values()),200)
        expected=({'E01':(2,'DELETE',None),'E02':(2,'UPSERT',90),'E03':(1,'UPSERT',50)},{('E02',(2,'UPSERT',95))})
        for n in range(len(events)+1):
            self.assertEqual(replay(events[:n]+events),expected)
    def test_windows(self):
        def bucket(field):
            return Counter(int(x[field][3:])//10 for x in events)
        self.assertEqual(bucket('arrival'),{0:3,1:4,2:1})
        self.assertEqual(bucket('event_time'),{0:5,1:3})
        for tolerance in (5,15):
            high=-1
            late=[]
            for x in events:
                minute=int(x['event_time'][3:])
                if (minute//10+1)*10<=high-tolerance:
                    late.append(x['id'])
                high=max(high,minute)
            self.assertEqual(late,['E01','E03'] if tolerance==5 else [])
    def test_cost(self):
        for key,total,median,ontime in [('A','0.95',190,[0,0]),('B','1.30',130,[3,1])]:
            batch=[r for r in runs if r['setup']==key]
            cost=sum(D(r['seconds'])*D(r['workers'])*D(r['brl_per_worker_hour']) for r in batch)/3600
            self.assertEqual(cost,D(total))
            self.assertEqual(sum(int(r['rows_out']) for r in batch),2997000)
            seconds=[int(r['seconds']) for r in batch]
            self.assertEqual(statistics.median(seconds),median)
            self.assertEqual([sum(x+d<=150 for x in seconds) for d in (0,25)],ontime)
        self.assertEqual((100+8*80,400+2*80,400+2*80+10*20),(740,560,760))
        self.assertEqual(round((600-100)/(8-2),2),83.33)
    def test_architecture(self):
        self.assertEqual(100*86400*1000,8640000000)
        queue=(300-200)*600
        self.assertEqual(queue,60000)
        self.assertEqual(queue/(200-100),600)

if __name__=='__main__':
    unittest.main()
