// Line icons for the "Who I am" cards on the About page. They take the card's text colour.
// The classed parts are what move when a card is hovered (see the .ic-* styles).
const ICONS = {
  experience: <><path className="ic-handle" d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M3 12.5h18" /></>,
  clients: <><g className="ic-person"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /></g><path className="ic-friend" d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></>,
  projects: <><path className="ic-top" d="M12 3 2.5 8 12 13l9.5-5L12 3Z" /><path d="m2.5 12.5 9.5 5 9.5-5" /><path className="ic-bottom" d="m2.5 17 9.5 5 9.5-5" /></>,
  useful: <><circle cx="12" cy="12" r="9" /><path className="ic-check" pathLength="1" d="m8 12.2 2.8 2.8L16.2 9.5" /></>,
  simple: <><path className="ic-star" d="M11 4c.7 4.600 3.600 7.500 8 8-4.400.700-7.300 3.600-8 8-.700-4.400-3.600-7.300-8-8 4.400-.500 7.300-3.400 8-8Z" /><path className="ic-twinkle" d="M19.500 2.500v4M17.500 4.500h4" /></>,
  ergonomic: <path className="ic-hand" d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V5.5a1.5 1.5 0 0 1 3 0V13V9a1.5 1.5 0 0 1 3 0v5.5a7 7 0 0 1-7 7h-1c-2.5 0-4-1-5.5-3L3 14.500a1.600 1.600 0 0 1 2.500-2L8 15" />,
  consistent: <><rect x="3" y="4" width="7" height="7" rx="2" /><rect x="14" y="4" width="7" height="7" rx="2" /><rect className="ic-star" x="3" y="13" width="7" height="7" rx="2" /><rect x="14" y="13" width="7" height="7" rx="2" /></>,
  location: <><g className="ic-pin"><path d="M12 18.5s-6-5.4-6-10a6 6 0 0 1 12 0c0 4.600-6 10-6 10Z" /><circle cx="12" cy="8.5" r="2.2" /></g><path className="ic-ground" d="M7 22h10" /></>,
};

export default function TileIcon({ name }) {
  return (
    <svg className="tile-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
