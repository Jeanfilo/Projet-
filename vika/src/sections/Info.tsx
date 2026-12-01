import { useEffect, useState } from 'react';
import { hours, hoursNote, mapsEmbed, mapsUrl, shop } from '../content';
import { fmtSlot, openStatus, todayIndex } from '../lib/hours';
import { Clock, Phone, Pin } from '../components/Icons';
import { Ornament } from '../components/Ornament';

export function Info() {
  // statut calculé après l'affichage : la page pré-générée ne doit pas figer l'heure de la construction
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);
  const [today, setToday] = useState(-1);
  const [map, setMap] = useState(false);
  useEffect(() => {
    const tick = () => { setStatus(openStatus(hours)); setToday(todayIndex()); };
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="infos" aria-labelledby="infos-title" className="py-20 sm:py-28">
      <div className="container-page">
        <div className="reveal mb-12 max-w-2xl">
          <p className="eyebrow">Infos pratiques</p>
          <h2 id="infos-title" className="title">Venir <em>Chez Vika.</em></h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="reveal rounded-[28px] bg-creme p-6 sm:p-9">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="flex gap-3">
                <Pin className="mt-1 h-5 w-5 shrink-0 text-brique" />
                <address className="not-italic"><strong className="font-semibold">{shop.street}</strong><br />{shop.zip} {shop.city}, {shop.region}</address>
              </div>
              <div className="flex gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-brique" />
                <a href={`tel:${shop.phoneIntl}`} className="py-1 font-semibold hover:underline">{shop.phone}</a>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-brun/15 pt-6">
              <h3 className="flex items-center gap-2 font-serif text-[1.7rem] font-medium"><Clock className="h-5 w-5 text-brique" /> Horaires</h3>
              {status && (
                <p className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.85rem] font-medium ${status.open ? 'bg-olive/15 text-olive-dark' : 'bg-brun/10 text-brun-soft'}`} role="status">
                  <span className={`h-2 w-2 rounded-full ${status.open ? 'bg-olive animate-pulse' : 'bg-brun-soft'}`} aria-hidden="true" />
                  {status.label}
                </p>
              )}
            </div>
            <table className="mt-4 w-full text-[0.97rem]">
              <caption className="sr-only">Horaires d’ouverture de la semaine</caption>
              <tbody>
                {hours.map((d, i) => (
                  <tr key={d.day} className={`border-b border-brun/10 last:border-0 ${i === today ? 'font-semibold text-brun' : 'text-brun-soft'}`}>
                    <th scope="row" className="py-2.5 pr-4 text-left font-[inherit]">{d.day}{i === today && <span className="ml-2 rounded-full bg-brique px-2 py-0.5 align-middle text-[0.68rem] font-semibold uppercase tracking-wider text-lait">Aujourd’hui</span>}</th>
                    <td className="py-2.5 text-right">{d.slots.length ? d.slots.map(fmtSlot).join(' · ') : 'Fermé'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-[0.85rem] text-brun-soft">{hoursNote}</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a href={mapsUrl} target="_blank" rel="noopener" className="btn-dark"><Pin className="h-[18px] w-[18px]" /> Itinéraire</a>
              <a href={`tel:${shop.phoneIntl}`} className="btn-line"><Phone className="h-[18px] w-[18px]" /> Appeler</a>
            </div>
          </div>

          {/* Carte Google chargée seulement à la demande : pas de cookie tiers sans accord */}
          <div className="reveal relative min-h-[380px] overflow-hidden rounded-[28px] bg-brun text-lait">
            {map ? (
              <iframe title={`Carte : ${shop.mapsQuery}`} src={mapsEmbed} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-map />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8 text-center">
                <div className="absolute inset-x-0 top-6"><Ornament color="#F5F0E7" opacity={0.25} /></div>
                <div className="absolute inset-x-0 bottom-6"><Ornament color="#F5F0E7" opacity={0.25} /></div>
                <div className="grid justify-items-center gap-4">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-lait/10"><Pin className="h-7 w-7" /></span>
                  <p className="font-serif text-[2rem] leading-tight">Place Lemercier, au cœur de Touques</p>
                  <p className="max-w-[40ch] text-[0.9rem] text-lait/70">La carte est fournie par Google Maps, qui peut déposer des cookies. <a href="#/cookies" className="underline">En savoir plus</a></p>
                  <button type="button" onClick={() => setMap(true)} className="btn-light mt-2">Afficher la carte</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
