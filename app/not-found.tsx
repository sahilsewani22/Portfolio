import Link from "next/link";

export default function NotFound() {
  return <main className="not-found"><p className="eyebrow">Wrong turn</p><h1>This page is still<br />on the drawing board.</h1><Link className="button button-light" href="/">Back to the work <span>↗</span></Link></main>;
}
