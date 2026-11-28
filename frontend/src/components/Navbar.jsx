import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Close, MenuIcon, ShoppingBag } from './Icons';

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="21" fill="#F2B857" />
      <path d="M12 18h17v12c0 3-2 5-5 5h-7c-3 0-5-2-5-5Z" fill="#662117" />
      <path d="M29 20c7-2 8 8 1 10" fill="none" stroke="#662117" strokeWidth="3" strokeLinecap="round" />
      <path d="M13 18c4 3 12 3 16 0" fill="none" stroke="#F5EED8" strokeWidth="2" />
      <circle cx="17" cy="14" r="2.4" fill="#FFF8E7" />
      <circle cx="24" cy="14" r="2.4" fill="#FFF8E7" />
    </svg>
  );
}

export default function Navbar() {
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`;

  return (
    <header className="site-header">
      <nav className="navbar-hug container-hug" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="ChocoHug Bar home">
          <BrandMark />
          <span className="brand-name">
            ChocoHug <span>Bar</span>
          </span>
        </Link>

        <div className={`nav-links${open ? ' is-open' : ''}`} id="primary-navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/menu" className={linkClass}>
            Menu
          </NavLink>
          <NavLink to="/orders" className={linkClass}>
            My Orders
          </NavLink>
        </div>

        <div className="nav-actions">
          <Link to="/cart" className="cart-pill" aria-label={`Cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`}>
            <ShoppingBag size={20} strokeWidth={1.9} aria-hidden="true" />
            <span className="cart-count" key={itemCount}>
              {itemCount}
            </span>
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="primary-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <Close size={23} aria-hidden="true" /> : <MenuIcon size={23} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
