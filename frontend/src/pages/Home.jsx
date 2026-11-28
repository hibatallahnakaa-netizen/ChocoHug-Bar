import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/Icons';

function RibbonDoodle({ className }) {
  return (
    <svg className={className} viewBox="0 0 300 160" aria-hidden="true">
      <path
        d="M4 128c50-72 88 26 142-42S258 22 296 62"
        fill="none"
        stroke="#E5A94C"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d="M12 146c48-64 90 18 138-44S256 40 292 78"
        fill="none"
        stroke="#F2B857"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path d="m224 16 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#E5A94C" opacity="0.8" />
    </svg>
  );
}

function SignatureSwash() {
  return (
    <svg className="signature-swash" viewBox="0 0 300 24" aria-hidden="true">
      <path
        d="M5 16c60-14 118 6 174-6 38-8 82-8 116-2"
        fill="none"
        stroke="#E5A94C"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M40 21c54-9 104 3 156-6"
        fill="none"
        stroke="#E5A94C"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-grain" aria-hidden="true" />
        <RibbonDoodle className="hero-ribbon hero-ribbon-left" />
        <RibbonDoodle className="hero-ribbon hero-ribbon-right" />

        <div className="container-hug hero-inner">
          <div className="hero-copy">
            <p className="hero-subtitle">Système de commande de chocolat chaud</p>
            <h1 className="hero-heading">
              <span className="hero-welcome">Welcome to</span>
              <span className="hero-title">ChocoHug Bar</span>
            </h1>
            <p className="hero-support">A little chocolate, a little comfort, a whole lot of happiness.</p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-gold">
                Order Now <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/menu" className="btn btn-hero-outline">
                Explore Our Menu
              </Link>
            </div>
          </div>

          <div className="hero-art" aria-label="Hot chocolate, a chocolate bar and a layered chocolate dessert">
            <div className="hero-art-item hero-art-mug">
              <img src="/images/classic-hug.svg" alt="Mug of hot chocolate with marshmallows" />
              <span className="floating-marshmallow float-one" aria-hidden="true" />
              <span className="floating-marshmallow float-two" aria-hidden="true" />
            </div>
            <div className="hero-art-item hero-art-bar">
              <img src="/images/chocolate-bar.svg" alt="Segmented chocolate bar with a peeled wrapper" />
            </div>
            <div className="hero-art-item hero-art-glass">
              <img src="/images/dessert-glass.svg" alt="Layered chocolate dessert glass with raspberries" />
            </div>
          </div>
        </div>

        <svg className="hero-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 42c180 44 360-32 540 8s330 40 510-4 270-26 390 8v36H0Z" fill="#FFF8E7" />
        </svg>
      </section>

      <section className="intro-section container-hug">
        <div className="intro-heading">
          <p className="section-label">A little note from us</p>
          <h2>Your favorite chocolate moments start here.</h2>
        </div>
        <div className="intro-body">
          <p>
            We make each cup slowly, with real chocolate and a little bit of theatre. Choose your favourite hug, make it
            completely yours, and we will take care of the rest.
          </p>
          <ol className="steps-list">
            <li>
              <span>01</span>
              <div>
                <h3>Pick your hug</h3>
                <p>Four signature chocolates, each with its own personality.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Make it yours</h3>
                <p>Choose a size, pile on the toppings and leave us a note.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Enjoy the moment</h3>
                <p>Follow your order and see when it is ready to collect.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="signature-band">
        <div className="container-hug signature-inner">
          <p className="handwritten">Made with love, served with extra chocolate.</p>
          <SignatureSwash />
          <p className="signature-caption">ChocoHug Bar, where every cup comes with a hug.</p>
        </div>
      </section>
    </>
  );
}
