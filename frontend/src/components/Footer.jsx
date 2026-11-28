import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-hug footer-grid">
        <div className="footer-intro">
          <p className="footer-brand">ChocoHug Bar</p>
          <p>A little cup of happiness, made just for you.</p>
          <p className="footer-signature">Made with love, served with extra chocolate.</p>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/menu">Our menu</Link>
          <Link to="/orders">My orders</Link>
        </div>
        <div className="footer-column">
          <h2>Good to know</h2>
          <p>Every hug is prepared fresh when you order.</p>
          <p>Système de commande de chocolat chaud.</p>
        </div>
      </div>
      <div className="container-hug footer-bottom">
        <span>ChocoHug Bar</span>
        <span>Sweet moments, one cup at a time.</span>
      </div>
    </footer>
  );
}
