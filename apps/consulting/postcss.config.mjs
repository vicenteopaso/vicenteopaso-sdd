// Tailwind v4 provides the same preflight reset opa.so uses, so the shared
// header and footer CSS (@opaso/ui) renders the same on both sites.
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
