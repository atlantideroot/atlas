/* Bouton principal (règle 3 de src/styles/regles.css) */
export const Bouton = ({ href, children, ...p }) => <a className="bt" href={href} {...p}>{children}</a>;
