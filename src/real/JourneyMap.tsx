import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Itinerary } from '../../shared/types';
import { decodePolyline } from './polyline';
import { baseMap } from './baseMap';
export default function JourneyMap({itinerary}:{itinerary:Itinerary}) {
  const element=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);
  const missing=itinerary.legs.filter(leg=>decodePolyline(leg.geometry).length<2).length;
  useEffect(()=>{
    if(!element.current)return;
    setFailed(false);
    const map=L.map(element.current,{scrollWheelZoom:false}).setView([itinerary.from.lat,itinerary.from.lon],13);
    baseMap().on('tileerror',()=>setFailed(true)).addTo(map);
    const bounds=L.latLngBounds([]);
    for(const leg of itinerary.legs){const points=decodePolyline(leg.geometry);if(points.length>1){L.polyline(points,{color:leg.mode==='WALK'?'#536776':leg.mode==='BUS'?'#965300':'#25665b',weight:5,dashArray:leg.mode==='WALK'?'7 8':undefined}).addTo(map);points.forEach(p=>bounds.extend(p));}}
    const stop=(lat:number,lon:number,label:string,color:string)=>{const text=document.createElement('span');text.textContent=label;L.circleMarker([lat,lon],{radius:8,color,fillColor:'white',fillOpacity:1,weight:3}).bindTooltip(text,{direction:'top'}).addTo(map);bounds.extend([lat,lon]);};
    stop(itinerary.from.lat,itinerary.from.lon,`Origen: ${itinerary.from.name}`,'#294d64');
    itinerary.legs.slice(1).forEach(leg=>stop(leg.from.lat,leg.from.lon,`Canvi: ${leg.from.name}`,'#866123'));
    stop(itinerary.to.lat,itinerary.to.lon,`Destinació: ${itinerary.to.name}`,'#25665b');
    if(bounds.isValid())map.fitBounds(bounds,{padding:[25,25],maxZoom:16});
    const observer=new ResizeObserver(()=>map.invalidateSize());observer.observe(element.current);
    return()=>{observer.disconnect();map.remove();};
  },[itinerary]);
  return <section className="journey-map-section" aria-label="Mapa del recorregut"><h2>Mapa del recorregut</h2><div ref={element} className="journey-map"/>
    <p className="real-subtle">Origen i destinació marcats · A peu: línia discontínua. Toca els punts per identificar-los.</p>
    {missing>0&&<p role="status">Hi ha {missing} trams sense geometria verificable; consulta les indicacions de sota.</p>}
    {failed&&<p role="status">No s’ha pogut carregar tot el mapa de fons. Conservem el recorregut i les indicacions de text.</p>}
  </section>;
}
