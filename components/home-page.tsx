"use client";

import { useLayoutEffect } from "react";
import { BC, setContent, type Content } from "@/lib/content";
import { homeContent, mountHome } from "@/lib/home";

export default function HomePage({ content }: { content: Content }) {
  setContent(content);
  const model = homeContent();
  const year = new Date().getFullYear();

  useLayoutEffect(() => mountHome(), []);

  return (
    <>
      <div id="preload" aria-hidden="true">
        <div className="drop" />
        <div className="pool" />
        <div className="pl">
          <svg id="plEnso" viewBox="0 0 200 200" />
        </div>
      </div>

      <nav className="nav" id="nav">
        <a className="brand" href="#top" aria-label={`${BC.brand} home`}>
          <svg id="navEnso" viewBox="0 0 200 200" aria-hidden="true" />
          <span>{BC.brand}</span>
        </a>
        <button className="nav-menu" type="button" aria-expanded="false" aria-controls="navList" aria-label="Open menu">
          <span className="nav-mt">Menu</span>
          <span className="nav-bars" aria-hidden="true"><i /><i /></span>
        </button>
        <ul id="navList">
          <li className="nav-ink" aria-hidden="true" />
          <li><a href="#about">Studio</a></li>
          <li><a href="#services">Craft</a></li>
          <li><a href="#work">Work</a></li>
          <li><a href="#process">Method</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>

      <main id="top">
        <header className="hero" id="hero">
          <div className="enso" role="img" aria-label={`${BC.brand} brush enso logo`}>
            <svg id="ensoSvg" viewBox="0 0 200 200" />
            <div className="seal" id="seal">{BC.short}</div>
          </div>
          <div className="hero-copy">
            <span className="label"><b>●</b> Software studio · <span id="heroLoc">{BC.location}</span></span>
            <h1 id="tagline" dangerouslySetInnerHTML={{ __html: model.tagline }} />
            <p className="sub" id="subline">{BC.subline}</p>
            <div className="ctas">
              <a className="cta" href="#work">See the work <span className="arr">→</span><svg className="u" id="ctaU" viewBox="0 0 300 22" preserveAspectRatio="none" /></a>
              <a className="cta ghost" href="#contact">Write to us</a>
            </div>
          </div>
          <div className="meta"><span>Ink on paper — a studio of two</span><span className="scr">Scroll to let it bleed <i /></span></div>
        </header>

        <section className="band" aria-hidden="true">
          <div className="row" id="bandA" dangerouslySetInnerHTML={{ __html: model.bandA }} />
          <div className="row o" id="bandB" dangerouslySetInnerHTML={{ __html: model.bandB }} />
        </section>

        <section className="ink-sec dark manifesto" id="about">
          <div className="inner wrap">
            <span className="label"><b>01</b> The studio</span>
            <div className="studio" id="studio">
              <div className="stage">
                <div className="code" aria-hidden="true">
                  <div className="bar" id="codeFile">{model.codeFile}</div>
                  <pre id="codeSrc" dangerouslySetInnerHTML={{ __html: model.code }} />
                </div>
                <p className="prose" id="prose" dangerouslySetInnerHTML={{ __html: model.prose }} />
              </div>
              <dl className="ledger" id="ledger" dangerouslySetInnerHTML={{ __html: model.ledger }} />
            </div>
          </div>
        </section>

        <section className="ink-sec light" id="services">
          <div className="inner wrap">
            <span className="label"><b>02</b> Craft</span>
            <h2 className="big">What the brush<br /><em>knows how to do.</em></h2>
            <div className="svc-list" id="svc" role="list" dangerouslySetInnerHTML={{ __html: model.svc }} />
          </div>
        </section>

        <section className="ink-sec dark" id="work">
          <div className="inner wrap">
            <div className="work-head">
              <div>
                <span className="label"><b>03</b> Selected work</span>
                <h2 className="big"><span className="ln"><span>Pages from</span></span><span className="ln"><span><em>the archive.</em></span></span></h2>
              </div>
              <div className="arc-count">
                <b>{model.count}</b>
                <span>Sheets in the pile<br />{model.span}</span>
                <p>Each project is a sheet torn from the studio sketchbook. Keep scrolling to leaf through, or open one to read the whole story.</p>
              </div>
            </div>
            <div className="arc">
              <nav className="arc-rail" aria-label="Projects">
                <span className="arc-prog"><i id="arcProg" /></span>
                <ol id="arcRail" dangerouslySetInnerHTML={{ __html: model.rail }} />
              </nav>
              <div className="arc-stack" id="arcStack" dangerouslySetInnerHTML={{ __html: model.cards }} />
            </div>
          </div>
        </section>

        <section className="ink-sec light proc-sec" id="process">
          <div className="inner">
            <div className="hz" id="hz" style={{ ["--n" as string]: String(BC.process.length) }}>
              <div className="hz-pin">
                <div className="hz-track" id="hzTrack">
                  <svg className="hz-thread" id="hzThread" aria-hidden="true" />
                  <div className="hz-intro">
                    <span className="label"><b>04</b> Method</span>
                    <h2 className="big"><span className="ln"><span>One stroke,</span></span><span className="ln"><span><em>four movements.</em></span></span></h2>
                    <p>Every project moves through the same four gestures — circle, triangle, square, line — from the first question to the day it goes live.</p>
                    <span className="hz-hint">Keep scrolling — the stroke draws on <i aria-hidden="true">→</i></span>
                  </div>
                  <ol className="hz-steps" dangerouslySetInnerHTML={{ __html: model.steps }} />
                </div>
                <span className="hz-nib" id="hzNib" aria-hidden="true" />
                <div className="hz-bar">
                  <span className="hz-now" id="hzNow">— / {BC.process.length}</span>
                  <div className="hz-tabs" id="hzTabs">
                    <i className="hz-fill" id="hzFill" />
                    <span className="hz-tl" dangerouslySetInnerHTML={{ __html: model.tabs }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="ink-sec dark" id="team">
          <div className="inner wrap">
            <span className="label"><b>05</b> The hands</span>
            <h2 className="big"><span className="ln"><span>Two hands,</span></span><span className="ln"><span><em>one brush.</em></span></span></h2>
            <div className="team" id="teamGrid" dangerouslySetInnerHTML={{ __html: model.team }} />
          </div>
        </section>

        <section className="ink-sec light" id="stack">
          <div className="inner wrap">
            <div className="spec-head">
              <div>
                <span className="label"><b>06</b> Tools &amp; words</span>
                <h2 className="big"><span className="ln"><span>The brushes</span></span><span className="ln"><span><em>we reach for.</em></span></span></h2>
              </div>
              <p>{BC.stack.length} tools in the rack, picked for each project — never the other way round.</p>
            </div>
            <ul className="spec" id="spec" dangerouslySetInnerHTML={{ __html: model.stack }} />
            <div className="quotes" id="quotes" dangerouslySetInnerHTML={{ __html: model.quotes }} />
          </div>
        </section>

        <section className="ink-sec dark contact" id="contact">
          <div className="inner wrap">
            <span className="label"><b>07</b> Begin</span>
            <h2 className="big"><span className="ln"><span>Let&apos;s write</span></span><span className="ln"><span><em>something bold.</em></span></span></h2>
            <a className="ct-mail" id="mail" href={`mailto:${BC.email}`} data-in="" aria-label={`Write to us at ${BC.email}`}>
              <span className="spread" />
              <span className="ct-k">Write to us</span>
              <span className="ct-addr" aria-hidden="true">
                <span className="ct-ln">
                  {[...BC.email].map((c, i) => (
                    <span key={i} style={{ ["--i" as string]: String(i) }}>{c}</span>
                  ))}
                </span>
                <svg id="mailU" viewBox="0 0 400 26" preserveAspectRatio="none" />
              </span>
              <i className="ct-arr" aria-hidden="true">→</i>
            </a>
            <div className="ct-cols" data-in="">
              <div className="fx" style={{ ["--i" as string]: "0" }}>
                <span className="k">Start</span>
                <p>Tell us what you are building. We answer every email.</p>
              </div>
              <div className="fx" style={{ ["--i" as string]: "1" }}>
                <span className="k">Studio</span>
                <p>{BC.location.split(" · ").map((l) => <span key={l} className="ct-row">{l}</span>)}</p>
              </div>
              <div className="fx" style={{ ["--i" as string]: "2" }}>
                <span className="k">Elsewhere</span>
                <ul className="ct-soc">
                  {BC.socials.map((s) => (
                    <li key={s.name}><a href={s.url} target="_blank" rel="noopener">{s.name}<i aria-hidden="true">↗</i></a></li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="ct-mark" id="ctMark" aria-hidden="true">
              <span className="o">{BC.brand}</span>
              <span className="fw"><span className="f">{BC.brand}</span></span>
              <span className="seal">{BC.short}</span>
            </div>
            <div className="foot">
              <span>{BC.brand} © {year}</span>
              <a className="ct-top" href="#top">Back to top ↑</a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
