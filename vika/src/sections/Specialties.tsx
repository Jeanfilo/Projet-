import { specialties } from '../content';

/* Galerie des catégories : une grande carte puis une mosaïque, sans prix ni références. */
export function Specialties() {
  return (
    <section id="specialites" aria-labelledby="spec-title" className="bg-creme py-20 sm:py-28">
      <div className="container-page">
        <div className="reveal mb-12 grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow">Nos spécialités</p>
            <h2 id="spec-title" className="title">Cinq rayons, <em>mille saveurs.</em></h2>
          </div>
          <p className="lead">Produits sucrés et salés, traditionnels ou importés : une sélection à découvrir en boutique.</p>
        </div>
        {/* une grande carte + quatre en carré */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[300px]">
          {specialties.map((s, i) => (
            <li
              key={s.title}
              className={`reveal group relative overflow-hidden rounded-[24px] bg-brun ${
                i === 0 ? 'min-h-[420px] sm:col-span-2 lg:row-span-2 lg:min-h-0' : 'min-h-[300px] lg:min-h-0'
              }`}
            >
              <img src={s.img.src} alt={s.img.alt} width={s.img.w} height={s.img.h} loading="lazy" className="card-img absolute inset-0 group-hover:scale-[1.05]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2a211b]/85 via-[#2a211b]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-lait sm:p-7 lg:p-6">
                <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-lait/70">{String(i + 1).padStart(2, '0')}</p>
                <h3 className={`font-serif font-medium leading-tight ${i === 0 ? 'text-[2.1rem] sm:text-[2.6rem]' : 'text-[1.7rem] lg:text-[1.5rem]'}`}>{s.title}</h3>
                <p className={`mt-2 max-w-[38ch] text-[0.95rem] text-lait/80 ${i ? 'lg:line-clamp-2 lg:text-[0.88rem]' : ''}`}>{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
