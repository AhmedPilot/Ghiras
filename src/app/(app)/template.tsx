/**
 * Gentle page-enter transition. Pure CSS so content is visible even before
 * JavaScript loads; disabled automatically for reduced motion (see globals.css).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
