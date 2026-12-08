"""Derive a Rodalies-only GTFS from official Renfe Cercanias. Python 3, stdlib only.
Source rows contain padded headers/values: strip padding consistently, never invent data.
Original download remains unchanged. Regionals and other Cercanias networks are excluded.
"""
import argparse,csv,io,json,hashlib,zipfile,datetime
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('--output',type=Path,default=Path('infra/otp/data/rodalies.gtfs.zip'));args=ap.parse_args()
lines={'R1','R2','R2N','R2S','R3','R4','R7','R8'}
with zipfile.ZipFile(args.source) as z:
 def read(name):
  for row in csv.DictReader(io.TextIOWrapper(z.open(name),encoding='utf-8-sig')):
   yield {k.strip():v.strip() for k,v in row.items()}
 routes=[r for r in read('routes.txt') if r['route_short_name'] in lines and r['route_id'].startswith('51')]
 assert routes and {r['route_type'] for r in routes} <= {'2','3'}, 'Unexpected Rodalies dataset'
 route_ids={r['route_id'] for r in routes}
 trips=[r for r in read('trips.txt') if r['route_id'] in route_ids]
 trip_ids={r['trip_id'] for r in trips}; services={r['service_id'] for r in trips}; shapes={r.get('shape_id') for r in trips}
 assert len(trip_ids)==len(trips),'Duplicate trip IDs'
 cal=[r for r in read('calendar.txt') if r['service_id'] in services]
 dates=[r for r in read('calendar_dates.txt') if r['service_id'] in services] if 'calendar_dates.txt' in z.namelist() else []
 today=datetime.date.today().strftime('%Y%m%d')
 assert any(r['start_date']<=today<=r['end_date'] for r in cal) or any(r['date']==today and r['exception_type']=='1' for r in dates),'No current service period'
 assert services <= {r['service_id'] for r in cal+dates},'Missing calendar references'
 args.output.parent.mkdir(parents=True,exist_ok=True)
 temporary=args.output.with_suffix('.tmp');counts={};stop_ids=set()
 with zipfile.ZipFile(temporary,'w',zipfile.ZIP_DEFLATED) as out:
  def write(name,rows):
   it=iter(rows);first=next(it,None)
   if first is None:return
   with out.open(name,'w') as stream:
    text=io.TextIOWrapper(stream,encoding='utf-8',newline='');writer=csv.DictWriter(text,fieldnames=list(first));writer.writeheader();writer.writerow(first);n=1
    for row in it:writer.writerow(row);n+=1
    text.flush();text.detach();counts[name]=n
  write('agency.txt',read('agency.txt'));write('routes.txt',routes);write('trips.txt',trips);write('calendar.txt',cal);write('calendar_dates.txt',dates)
  def times():
   for r in read('stop_times.txt'):
    if r['trip_id'] in trip_ids:stop_ids.add(r['stop_id']);yield r
  write('stop_times.txt',times())
  stops=list(read('stops.txt'));byid={r['stop_id']:r for r in stops}
  assert stop_ids <= byid.keys(),'Missing stops'
  for sid in list(stop_ids):
   parent=byid[sid].get('parent_station')
   if parent:stop_ids.add(parent)
  write('stops.txt',(s for s in stops if s['stop_id'] in stop_ids))
  if 'shapes.txt' in z.namelist():write('shapes.txt',(r for r in read('shapes.txt') if r['shape_id'] in shapes))
  if 'transfers.txt' in z.namelist():write('transfers.txt',(r for r in read('transfers.txt') if r['from_stop_id'] in stop_ids and r['to_stop_id'] in stop_ids and all(not r.get(k) or r[k] in allowed for k,allowed in [('from_route_id',route_ids),('to_route_id',route_ids),('from_trip_id',trip_ids),('to_trip_id',trip_ids)])))
 temporary.replace(args.output)
 active={r['service_id'] for r in cal if r['start_date']<=today<=r['end_date'] and r[datetime.date.today().strftime('%A').lower()]=='1'}
 for r in dates:
  if r['date']==today:
   if r['exception_type']=='1':active.add(r['service_id'])
   else:active.discard(r['service_id'])
 evidence={'downloadUrl':'https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip','license':'CC BY 4.0','preparedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceSha256':hashlib.sha256(args.source.read_bytes()).hexdigest(),'derivedSha256':hashlib.sha256(args.output.read_bytes()).hexdigest(),'counts':counts,'routeTypes':{t:sum(r['route_type']==t for r in routes) for t in sorted({r['route_type'] for r in routes})},'lines':sorted({r['route_short_name'] for r in routes}),'calendarStart':min(r['start_date'] for r in cal),'calendarEnd':max(r['end_date'] for r in cal),'activeDate':today,'activeTrips':sum(t['service_id'] in active for t in trips),'transformation':'Only Barcelona Rodalies R1/R2/R2N/R2S/R3/R4/R7/R8; consistent whitespace trimming; related rows retained; no invented schedules or geometry','stations':[s for s in stops if s['stop_id'] in stop_ids and any(n in s['stop_name'].lower() for n in ['sant feliu','castelldefels','badalona','barcelona-sants'])]}
 args.output.with_suffix('.metadata.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
 print(json.dumps({k:v for k,v in evidence.items() if k not in ['stations','transformation']},ensure_ascii=True))
