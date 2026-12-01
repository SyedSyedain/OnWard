import Portrait from '../../../components/people/Portraits.jsx';

const SIZES = { sm: 'size-8', md: 'size-11', lg: 'size-13' };

/** A colleague's drawn portrait in a circle. Their name is always written beside it. */
export default function Avatar({ id, size = 'md' }) {
  return (
    <span data-who={id} className={`block shrink-0 overflow-hidden rounded-full bg-(--pt-back) ${SIZES[size]}`} aria-hidden>
      <Portrait who={id} />
    </span>
  );
}
