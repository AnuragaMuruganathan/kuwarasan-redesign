import Image from "next/image";
import BookingBar from "@/components/BookingBar";
import Enquiry from "@/components/Enquiry";
import Grounds from "@/components/Grounds";
import Header from "@/components/Header";
import LivingPool from "@/components/LivingPool";
import MotionGate from "@/components/MotionGate";
import Stay from "@/components/Stay";
import { ACTIVITIES, PACKAGES, PLACES, SITE, WHATSAPP } from "@/lib/content";

const ext = { target: "_blank", rel: "noopener" } as const;
const terraces = <div className="terraces" aria-hidden="true" />;

export default function Page() {
  return (
    <>
      <Header />
      <main id="main">
        <section id="home" className="hero" aria-labelledby="home-h">
          <div className="hero-photo">
            <picture>
              <source media="(max-width: 700px)" srcSet="/img/hero-m.webp" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/hero.webp" width={1920} height={1023} fetchPriority="high" alt="The Kuwarasan infinity pool at sunset, lined with parasols and palms, looking out to the rice fields" />
            </picture>
            <LivingPool />
          </div>
          <div className="hero-foot">
            <h1 id="home-h">A quiet resort in the rice fields of Ubud</h1>
            <BookingBar />
          </div>
        </section>

        <Grounds />

        <section id="stay" className="leaf" aria-labelledby="stay-h">
          {terraces}
          <div className="wrap rooms-wrap"><Stay /></div>
        </section>

        <section id="dining-spa" className="paper" aria-labelledby="dining-h">
          <div className="wrap stack">
            <div className="top">
              <h2 id="dining-h">Dining and spa</h2>
              <a className="btn quiet" href={`${SITE}/reservation-resto/`} {...ext}>Reserve a table</a>
            </div>
            <ul className="places">
              {PLACES.map((p) => (
                <li key={p.name}>
                  <a href={SITE + p.href} {...ext}>
                    <span className="ph"><Image src={`/img/${p.img}.webp`} width={p.w} height={p.h} alt={p.alt} loading="lazy" /></span>
                    <h3>{p.name}</h3>
                    <p>{p.text}</p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="activities" className="mist" aria-labelledby="act-h offers-h">
          <div className="wrap halves">
            <div className="stack">
              <div className="top">
                <h2 id="act-h">Activities</h2>
              </div>
              <ul className="rows">
                {ACTIVITIES.map((a) => (
                  <li key={a.name}>
                    <Image src={`/img/${a.img}.webp`} width={432} height={288} alt={a.alt} loading="lazy" />
                    <div><h3>{a.name}</h3><p>{a.note}</p></div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="stack">
              <div className="top"><h2 id="offers-h">Offers</h2></div>
              <ul className="rows">
                {PACKAGES.map((p) => (
                  <li key={p.name}>
                    <Image src={`/img/${p.img}.webp`} width={432} height={288} alt={p.alt} loading="lazy" />
                    <div><h3>{p.name}</h3><p>{p.note}</p></div>
                    <a className="btn quiet" href={p.href} aria-label={`View ${p.name}`} {...ext}>View</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="wedding" className="deep" aria-labelledby="wed-h">
          <div className="wrap wedding">
            <div className="chapel" data-open="gable">
              <Image src="/img/wedding.webp" width={1600} height={1067} alt="Aisle of white flowers leading to the altar of the open bamboo wedding chapel, with rice fields beyond" loading="lazy" />
            </div>
            <div className="wed-copy">
              <h2 id="wed-h">Weddings in the bamboo chapel</h2>
              <p>An open chapel on the top deck, with rice fields on every side.</p>
              <ul>
                <li><h3>Blessing and reception</h3><p>Up to 50 guests</p></li>
                <li><h3>Elopement</h3><p>Just the two of you</p></li>
              </ul>
              <a className="btn light" href={`${SITE}/wedding-chapel/`} {...ext}>See wedding packages</a>
            </div>
          </div>
        </section>

        <section id="contact" className="leaf" aria-labelledby="contact-h">
          {terraces}
          <div className="wrap contact">
            <div className="contact-info">
              <h2 id="contact-h">Contact</h2>
              <address>
                <p translate="no">Jalan Cinta, Br. Penusuan, Tegallalang, Ubud 80561, Bali</p>
                <p><a href="tel:+623619083377">(0361) 9083377</a></p>
                <p><a href={`https://wa.me/${WHATSAPP}`} {...ext}>WhatsApp +62 898 7607 020</a></p>
                <p><a href="mailto:info@kuwarasan.com">info@kuwarasan.com</a></p>
              </address>
              <a className="btn quiet" href="https://www.google.com/maps/search/?api=1&query=Kuwarasan%20A%20Pramana%20Experience%20Tegallalang%20Ubud" {...ext}>Get directions</a>
              <ul className="awards" aria-label="Awards">
                <li><a href="https://luxurylifestyleawards.com/winners/boutique-resort/luxurious-retreat-kuwarasan-a-pramana-experience-bali" {...ext}><Image src="/img/lux24.webp" width={420} height={167} alt="Luxury Lifestyle Awards 2024, Best Luxury Boutique Resort, Bali" loading="lazy" /></a></li>
                <li><Image src="/img/top100.webp" width={220} height={378} alt="Luxury Lifestyle Awards, Top 100 Best of the Best of the World 2025" loading="lazy" /></li>
                <li><Image src="/img/bta.webp" width={260} height={269} alt="Bali Tourism Awards 2022/2023" loading="lazy" /></li>
                <li className="on-dark"><Image src="/img/t26.webp" width={200} height={244} alt="Tripadvisor Travellers’ Choice 2026" loading="lazy" /></li>
              </ul>
            </div>
            <Enquiry />
          </div>
          <footer className="foot">
            <div className="foot-in">
              <p>© 2026 Kuwarasan Resort</p>
              <nav aria-label="Footer">
                <a href={`${SITE}/gallery/`} {...ext}>Gallery</a>
                <a href="https://member.pramanaexperience.com/register?ref=2&link_src=web" {...ext}>Become a member</a>
                <a href="https://instagram.com/kuwarasanubud/" {...ext}>Instagram</a>
                <a href="https://facebook.com/people/Kuwarasan-A-Pramana-Experience/61550808131487/" {...ext}>Facebook</a>
              </nav>
            </div>
          </footer>
        </section>
      </main>
      <MotionGate />
    </>
  );
}
