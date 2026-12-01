/**
 * A folder that opens under the pointer (or on focus): its flap tips forward and the
 * items inside float up in a fan, one after another. Decorative, so the items are not links.
 */
export default function FolderFloat({ items, label, sublabel }) {
  const middle = (items.length - 1) / 2;

  return (
    <button type="button" className="ffold" aria-label={`${label}, ${sublabel}`}>
      <span className="ffold__items" aria-hidden="true">
        {items.map((item, index) => (
          <span key={item} className="ffold__item num" style={{ '--i': index, '--off': index - middle }}>
            {item}
          </span>
        ))}
      </span>
      <span className="ffold__back" aria-hidden="true" />
      <span className="ffold__paper" aria-hidden="true" />
      <span className="ffold__front" aria-hidden="true">
        <span className="ffold__label">{label}</span>
        <span className="ffold__sub">{sublabel}</span>
      </span>
    </button>
  );
}
