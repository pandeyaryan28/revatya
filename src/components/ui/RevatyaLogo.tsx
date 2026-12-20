import { Link } from 'react-router-dom';

export function RevatyaLogo() {
  return (
    <Link className="brand" to="/" aria-label="Revatya home">
      <svg className="brand-symbol" viewBox="0 0 56 47" fill="currentColor" aria-hidden="true">
        <path d="M9.5 30.7A18.6 18.6 0 0 1 42 13.1C34 21.6 17.2 30.4 9.5 30.7ZM13 36.7a18.6 18.6 0 0 0 31.2-18.5C34.4 29 21.9 34.8 13 36.7Z" />
        <path d="M8 24.9c-2.7 3.4-4 6.6-.5 7.2 8.5 1.6 32.7-12.3 39.8-22.3-6.1 13.1-32 28-42.1 26.4C-1.4 35 2 28.7 8 24.9Z" />
        <path d="m49 0 1.7 5.1L56 7l-5.3 1.8L49 14l-1.8-5.2L42 7l5.2-1.9Z" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 165 20" className="brand-type" fill="none" stroke="currentColor" strokeWidth="2.6">
        <path d="M1.5 19.3V2h10.2c7 0 7 9.1 0 9.1H1.6m9.1 0 6.8 8.3M42.7 2H28.2v16h14.5M28.2 10h12.4M52 1l8.6 17h1L70 1M76 19l9-17h.7l9.1 17M81 13.2h9.2M100 2h17m-8.5 0v17.3M124 1l8.3 9.9L140.6 1m-8.3 10v8.3M145 19l8.8-17h.8l9.1 17m-15-5.8h10.6"/>
      </svg>
    </Link>
  );
}
