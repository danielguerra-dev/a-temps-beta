export function decodePolyline(encoded?: string): [number,number][] {
  if (!encoded) return [];
  let index=0,lat=0,lon=0; const points:[number,number][]=[];
  const component=()=>{
    let result=0,shift=0,b=0;
    do { if(index>=encoded.length||shift>30) throw new Error('Invalid polyline'); b=encoded.charCodeAt(index++)-63; if(b<0||b>63) throw new Error('Invalid character'); result|=(b&31)<<shift;shift+=5; } while(b>=32);
    return result&1 ? ~(result>>1) : result>>1;
  };
  try { while(index<encoded.length) {lat+=component();lon+=component();if(Math.abs(lat)>9000000||Math.abs(lon)>18000000) return [];points.push([lat/1e5,lon/1e5]);} } catch {return [];}
  return points;
}
