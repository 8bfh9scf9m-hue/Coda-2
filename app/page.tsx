import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export default function Landing() {
  return (
    <div className="wrap">
      <div className="topbar">
        <div className="wordmark">
          {APP_NAME}
          <span className="dot">.</span>
        </div>
        <Link href="/app" className="nav-link">Open app →</Link>
      </div>

      <div className="landing-hero">
        <div className="landing-eyebrow">For people who go to gigs</div>
        <h1>
          Every gig you've<br />
          <span className="glow">ever been to,</span><br />
          remembered.
        </h1>
        <p>
          Log the shows you've seen and {APP_NAME} keeps the count — every artist,
          city, hour and pound. Your whole live-music life, in one place to look back on.
        </p>
        <div className="landing-cta">
          <Link href="/app" className="btn btn-primary">Start logging — free</Link>
        </div>
        <div className="landing-note">No account needed. Saved to your device.</div>
      </div>

      <div className="landing-features">
        <div className="feature">
          <div className="feature-num">01</div>
          <h3>Log every show</h3>
          <p>Search any artist in the world, add the venue, date and what you paid.</p>
        </div>
        <div className="feature">
          <div className="feature-num">02</div>
          <h3>Watch your stats stack</h3>
          <p>Shows, artists, cities, hours and total spend — a card built to share.</p>
        </div>
        <div className="feature">
          <div className="feature-num">03</div>
          <h3>Build your passport</h3>
          <p>See every country and city your gigs have taken you to, filling in over time.</p>
        </div>
      </div>

      <div className="landing-bottom">
        <h2>See your year in gigs.</h2>
        <Link href="/app" className="btn btn-primary">Start logging</Link>
      </div>

      <div className="footer">
        {APP_NAME} · a place to look back on the shows you've seen.
      </div>
    </div>
  );
}
