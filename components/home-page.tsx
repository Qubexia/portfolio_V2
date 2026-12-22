"use client";

import { useLayoutEffect } from "react";
import type { CSSProperties, ReactNode } from "react";
import { BC, setContent, type Content } from "@/lib/content";
import { homeContent, mountHome } from "@/lib/home";
import { INK } from "@/lib/ink";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

function Edge({ n }: { n: number }) {
  return <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: INK.edge(n) }} />;
}

function Head({ n, label, a, b, children }: { n: string; label: string; a: string; b: string; children?: ReactNode }) {
  return (
    <div className="sh wrap" data-r="">
      <span className="label fx"><b>{n}</b> {label}</span>
      <h2 className="big">
        <span className="rise"><span>{a}</span></span>
        <span className="rise"><span style={i(1)}><em>{b}</em></span></span>
      </h2>
      {children}
    </div>
  );
}

export default function HomePage({ content }: { content: Content }) {
  setContent(content);
  const model = homeContent();
  const year = new Date().getFullYear();

  useLayoutEffect(() => mountHome(), []);

  return (
    <>
      <div id="preload" aria-hidden="true">
        <svg id="plEnso" viewBox="0 0 200 200" />
        <span className="rise"><span>{BC.brand}</span></span>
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
            <div className="seal">{BC.short}</div>
          </div>
          <h1 id="tagline" dangerouslySetInnerHTML={{ __html: model.tagline }} />
          <div className="hero-b">
            <p className="sub fx" style={i(3)}>{BC.subline}</p>
            <div className="ctas fx" style={i(4)}>
              <a className="cta" href="#work">See the work <span className="arr">→</span><svg className="u" id="ctaU" viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true" /></a>
              <a className="cta ghost" href="#contact">Write to us</a>
            </div>
            <span className="hero-m fx" style={i(5)}>{BC.location}</span>
          </div>
        </header>

        <section className="band" aria-hidden="true">
          <div className="row" dangerouslySetInnerHTML={{ __html: model.bandA }} />
          <div className="row o" dangerouslySetInnerHTML={{ __html: model.bandB }} />
        </section>

        <section className="ink-sec dark" id="about">
          <Edge n={1} />
          <div className="wrap">
            <div data-r=""><span className="label fx"><b>01</b> The studio</span></div>
            <div className="studio">
              <p className="prose" data-r="" dangerouslySetInnerHTML={{ __html: model.prose }} />
              <div className="code fx-b" data-r="" aria-hidden="true">
                <div className="bar"><i /><i /><i />{model.codeFile}</div>
                <pre dangerouslySetInnerHTML={{ __html: model.code }} />
              </div>
            </div>
            <dl className="ledger" data-r="" dangerouslySetInnerHTML={{ __html: model.ledger }} />
          </div>
        </section>

        <section className="ink-sec light" id="services">
          <Head n="02" label="Craft" a="What the brush" b="knows how to do." />
          <div className="craft wrap" id="craft" data-r="" style={{ ["--n" as string]: String(BC.services.length) }}>
            <i className="cr-slab" aria-hidden="true" />
            <ol dangerouslySetInnerHTML={{ __html: model.svc }} />
          </div>
        </section>

        <section className="ink-sec dark" id="work">
          <Edge n={2} />
          <Head n="03" label="Selected work" a="Pages from" b="the archive.">
            <div className="arc-count fx" style={i(3)}>
              <b>{model.count}</b>
              <span>Projects<br />{model.span}</span>
            </div>
          </Head>
          <div className="plates" dangerouslySetInnerHTML={{ __html: model.plates }} />
          {model.index && (
            <div className="wrap">
              <ol className="idx" start={7} dangerouslySetInnerHTML={{ __html: model.index }} />
            </div>
          )}
        </section>

        <section className="ink-sec light" id="process">
          <Head n="04" label="Method" a="One stroke," b="four movements.">
            <p className="fx" style={i(3)}>Every project moves through the same four gestures, from the first question to the day it goes live.</p>
          </Head>
          <ol className="sg" data-r="" dangerouslySetInnerHTML={{ __html: model.steps }} />
        </section>

        <section className="ink-sec dark" id="team">
          <Edge n={3} />
          <Head n="05" label="The hands" a="Two hands," b="one brush." />
          <div className="team wrap" data-r="" dangerouslySetInnerHTML={{ __html: model.team }} />
        </section>

        <section className="ink-sec light" id="stack">
          <Head n="06" label="Tools & words" a="The brushes" b="we reach for.">
            <p className="fx" style={i(3)}>{BC.stack.length} tools in the rack, picked for each project — never the other way round.</p>
          </Head>
          <ul className="rack wrap" data-r="" dangerouslySetInnerHTML={{ __html: model.stack }} />
          <div className="quotes wrap" dangerouslySetInnerHTML={{ __html: model.quotes }} />
        </section>

        <section className="ink-sec dark contact" id="contact">
          <Edge n={4} />
          <Head n="07" label="Begin" a="Let’s write" b="something bold." />
          <div className="wrap">
            <a className="ct-mail" data-r="" href={`mailto:${BC.email}`} aria-label={`Write to us at ${BC.email}`}>
              <span className="ct-k fx">Write to us</span>
              <span className="ct-addr" aria-hidden="true">
                <span className="rise"><span>{BC.email}</span></span>
                <svg viewBox="0 0 400 26" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: model.mailU }} />
              </span>
              <i className="ct-arr" aria-hidden="true">→</i>
            </a>
            <div className="ct-cols" data-r="">
              <div className="fx" style={i(0)}>
                <span className="k">Start</span>
                <p>Tell us what you are building. We answer every email.</p>
              </div>
              <div className="fx" style={i(1)}>
                <span className="k">Studio</span>
                <p>{BC.location.split(" · ").map((l) => <span key={l} className="ct-row">{l}</span>)}</p>
              </div>
              <div className="fx" style={i(2)}>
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
