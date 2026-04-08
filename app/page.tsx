"use client";

import { useState, useEffect } from "react";

type TabIdx = 0 | 1 | 2;

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabIdx>(0);

  // CPM tab state
  const [cpmMode, setCpmMode] = useState<"cpm" | "cost" | "imp">("cpm");
  const [cpmCost, setCpmCost] = useState("");
  const [cpmImp, setCpmImp] = useState("");
  const [cpmRate, setCpmRate] = useState("");

  // CPC tab state
  const [cpcMode, setCpcMode] = useState<"cpc" | "cost" | "clicks">("cpc");
  const [cpcCost, setCpcCost] = useState("");
  const [cpcClicks, setCpcClicks] = useState("");
  const [cpcRate, setCpcRate] = useState("");

  // CTR tab state
  const [ctrMode, setCtrMode] = useState<"ctr" | "clicks" | "imp">("ctr");
  const [ctrClicks, setCtrClicks] = useState("");
  const [ctrImp, setCtrImp] = useState("");
  const [ctrRate, setCtrRate] = useState("");

  // Results state
  const [showResults, setShowResults] = useState(false);
  const [resultLabels, setResultLabels] = useState<[string, string, string]>(["", "", ""]);
  const [resultValues, setResultValues] = useState<[string, string, string]>(["—", "—", "—"]);
  const [resultNotes, setResultNotes] = useState<[string, string, string]>(["", "", ""]);
  const [benchmark, setBenchmark] = useState<{ text: string; type: "g" | "a" | "h" } | null>(null);

  // Scenario state
  const [scenarios, setScenarios] = useState<Array<{ budget: number; imp: number; reach: number; current: boolean }>>([]);
  const [showScenarios, setShowScenarios] = useState(false);

  // Converter state
  const [convCpm, setConvCpm] = useState("5.00");
  const [convCtr, setConvCtr] = useState("2.0");
  const [convCpc, setConvCpc] = useState("$0.25");

  // FAQ state
  const [openFaq, setOpenFaq] = useState<Set<number>>(new Set());

  const fmt = (n: number | string) =>
    n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  const pf = (v: string) => parseFloat(v) || 0;

  // CPM calculation
  function calcCPM() {
    const c = pf(cpmCost),
      i = pf(cpmImp),
      p = pf(cpmRate);
    let rc = 0,
      ri = 0,
      rp = 0;

    if (cpmMode === "cpm" && c > 0 && i > 0) {
      rp = (c / i) * 1000;
      rc = c;
      ri = i;
      setCpmRate(rp.toFixed(2));
    } else if (cpmMode === "cost" && p > 0 && i > 0) {
      rc = (p * i) / 1000;
      rp = p;
      ri = i;
      setCpmCost(rc.toFixed(2));
    } else if (cpmMode === "imp" && c > 0 && p > 0) {
      ri = (c / p) * 1000;
      rp = p;
      rc = c;
      setCpmImp(Math.round(ri).toString());
    } else {
      return;
    }

    setResultLabels(["CPM", "Total Cost", "Impressions"]);
    setResultValues([
      "$" + rp.toFixed(2),
      "$" + fmt(rc.toFixed(2)),
      fmt(Math.round(ri)),
    ]);
    setResultNotes(["Cost per 1,000 views", "Campaign spend", "Total ad views"]);
    setShowResults(true);

    if (rp < 5) setBenchmark({ text: `✓ $${rp.toFixed(2)} CPM — below industry average. Great efficiency.`, type: "g" });
    else if (rp <= 15) setBenchmark({ text: `~ $${rp.toFixed(2)} CPM — within typical range. A/B test creatives to optimize.`, type: "a" });
    else setBenchmark({ text: `⚠ $${rp.toFixed(2)} CPM — above average. Review targeting and bidding.`, type: "h" });

    // Build scenarios
    const budgets = [500, 1000, 2000, 5000, 10000, 25000, 50000];
    const rounded = Math.round(rc);
    const all = [...budgets];
    if (!all.includes(rounded) && rounded > 0) {
      all.push(rounded);
      all.sort((a, b) => a - b);
    }
    setScenarios(
      all.map((b) => ({
        budget: b,
        imp: Math.round((b / rp) * 1000),
        reach: Math.round(((b / rp) * 1000) * 0.6),
        current: b === rounded,
      }))
    );
    setShowScenarios(true);

    setConvCpm(rp.toFixed(2));
  }

  function calcCPC() {
    const c = pf(cpcCost),
      k = pf(cpcClicks),
      p = pf(cpcRate);
    let rc = 0,
      rk = 0,
      rp = 0;

    if (cpcMode === "cpc" && c > 0 && k > 0) {
      rp = c / k;
      rc = c;
      rk = k;
      setCpcRate(rp.toFixed(2));
    } else if (cpcMode === "cost" && p > 0 && k > 0) {
      rc = p * k;
      rp = p;
      rk = k;
      setCpcCost(rc.toFixed(2));
    } else if (cpcMode === "clicks" && c > 0 && p > 0) {
      rk = Math.round(c / p);
      rp = p;
      rc = c;
      setCpcClicks(rk.toString());
    } else {
      return;
    }

    setResultLabels(["CPC", "Total Cost", "Clicks"]);
    setResultValues([
      "$" + rp.toFixed(2),
      "$" + fmt(rc.toFixed(2)),
      fmt(rk),
    ]);
    setResultNotes(["Cost per click", "Campaign spend", "Total clicks"]);
    setShowResults(true);

    if (rp < 0.5) setBenchmark({ text: `✓ $${rp.toFixed(2)} CPC — very competitive.`, type: "g" });
    else if (rp <= 2) setBenchmark({ text: `~ $${rp.toFixed(2)} CPC — typical range for most industries.`, type: "a" });
    else setBenchmark({ text: `⚠ $${rp.toFixed(2)} CPC — consider optimizing keywords and targeting.`, type: "h" });

    setShowScenarios(false);
  }

  function calcCTR() {
    const k = pf(ctrClicks),
      i = pf(ctrImp),
      r = pf(ctrRate);
    let rk = 0,
      ri = 0,
      rr = 0;

    if (ctrMode === "ctr" && k > 0 && i > 0) {
      rr = (k / i) * 100;
      rk = k;
      ri = i;
      setCtrRate(rr.toFixed(2));
    } else if (ctrMode === "clicks" && r > 0 && i > 0) {
      rk = Math.round((r / 100) * i);
      rr = r;
      ri = i;
      setCtrClicks(rk.toString());
    } else if (ctrMode === "imp" && k > 0 && r > 0) {
      ri = Math.round(k / (r / 100));
      rr = r;
      rk = k;
      setCtrImp(ri.toString());
    } else {
      return;
    }

    setResultLabels(["CTR", "Clicks", "Impressions"]);
    setResultValues([rr.toFixed(2) + "%", fmt(rk), fmt(ri)]);
    setResultNotes(["Click-through rate", "Total clicks", "Total ad views"]);
    setShowResults(true);

    if (rr >= 2) setBenchmark({ text: `✓ ${rr.toFixed(2)}% CTR — above average. Your ad resonates well.`, type: "g" });
    else if (rr >= 0.5) setBenchmark({ text: `~ ${rr.toFixed(2)}% CTR — within normal range. Test new headlines.`, type: "a" });
    else setBenchmark({ text: `⚠ ${rr.toFixed(2)}% CTR — below average. Rethink targeting and creative.`, type: "h" });

    setShowScenarios(false);
  }

  // Auto-calc on input
  useEffect(() => { if (activeTab === 0) calcCPM(); /* eslint-disable-next-line */ }, [cpmCost, cpmImp, cpmRate, cpmMode]);
  useEffect(() => { if (activeTab === 1) calcCPC(); /* eslint-disable-next-line */ }, [cpcCost, cpcClicks, cpcRate, cpcMode]);
  useEffect(() => { if (activeTab === 2) calcCTR(); /* eslint-disable-next-line */ }, [ctrClicks, ctrImp, ctrRate, ctrMode]);

  // Converter
  useEffect(() => {
    const cpm = pf(convCpm),
      ctr = pf(convCtr);
    if (cpm > 0 && ctr > 0) setConvCpc("$" + (cpm / (ctr * 10)).toFixed(2));
  }, [convCpm, convCtr]);

  // Tab switch resets results
  function switchTab(i: TabIdx) {
    setActiveTab(i);
    setShowResults(false);
    setShowScenarios(false);
  }

  // Reset fields when mode changes in CPM tab
  function changeCpmMode(m: "cpm" | "cost" | "imp") {
    setCpmMode(m);
    if (m === "cpm") setCpmRate("");
    else if (m === "cost") setCpmCost("");
    else setCpmImp("");
  }
  function changeCpcMode(m: "cpc" | "cost" | "clicks") {
    setCpcMode(m);
    if (m === "cpc") setCpcRate("");
    else if (m === "cost") setCpcCost("");
    else setCpcClicks("");
  }
  function changeCtrMode(m: "ctr" | "clicks" | "imp") {
    setCtrMode(m);
    if (m === "ctr") setCtrRate("");
    else if (m === "clicks") setCtrClicks("");
    else setCtrImp("");
  }

  function toggleFaq(i: number) {
    const newSet = new Set(openFaq);
    if (newSet.has(i)) newSet.delete(i);
    else newSet.add(i);
    setOpenFaq(newSet);
  }

  return (
    <>
      <div className="nav">
        <div className="nav-logo">
          Ad<b>Metrics</b>
        </div>
        <div className="nav-r">Free Marketing Calculators</div>
      </div>

      <section className="hero">
        <h1>
          Free <span>Advertising</span> Calculators
        </h1>
        <p>
          Calculate CPM, CPC, and CTR instantly — with budget scenarios and
          industry benchmarks. Used by 10,000+ marketers.
        </p>
      </section>

      <div className="mx sec">
        <div className="card">
          {/* TABS */}
          <div className="tabs">
            <div className={`tab ${activeTab === 0 ? "on" : ""}`} onClick={() => switchTab(0)}>
              CPM Calculator
            </div>
            <div className={`tab ${activeTab === 1 ? "on" : ""}`} onClick={() => switchTab(1)}>
              CPC Calculator
            </div>
            <div className={`tab ${activeTab === 2 ? "on" : ""}`} onClick={() => switchTab(2)}>
              CTR Calculator
            </div>
          </div>

          {/* TAB 0: CPM */}
          <div className={`tab-body ${activeTab === 0 ? "on" : ""}`}>
            <div className="calc-mode">
              <button className={cpmMode === "cpm" ? "on" : ""} onClick={() => changeCpmMode("cpm")}>Find CPM</button>
              <button className={cpmMode === "cost" ? "on" : ""} onClick={() => changeCpmMode("cost")}>Find Cost</button>
              <button className={cpmMode === "imp" ? "on" : ""} onClick={() => changeCpmMode("imp")}>Find Impressions</button>
            </div>
            <div className="ig">
              <div>
                <label>Total Ad Spend</label>
                <div className="iw">
                  <span className="pf">$</span>
                  <input type="number" className={`hp ${cpmMode === "cost" ? "rf" : ""}`} readOnly={cpmMode === "cost"} placeholder="5,000" value={cpmCost} onChange={(e) => setCpmCost(e.target.value)} />
                </div>
                <div className="hn">Campaign budget</div>
              </div>
              <div>
                <label>Impressions</label>
                <div className="iw">
                  <input type="number" className={cpmMode === "imp" ? "rf" : ""} readOnly={cpmMode === "imp"} placeholder="1,000,000" value={cpmImp} onChange={(e) => setCpmImp(e.target.value)} />
                </div>
                <div className="hn">Total ad views</div>
              </div>
              <div>
                <label>CPM Rate</label>
                <div className="iw">
                  <span className="pf">$</span>
                  <input type="number" step="any" className={`hp ${cpmMode === "cpm" ? "rf" : ""}`} readOnly={cpmMode === "cpm"} placeholder="5.00" value={cpmRate} onChange={(e) => setCpmRate(e.target.value)} />
                </div>
                <div className="hn">Cost per 1,000 views</div>
              </div>
            </div>
            <button className="btn" onClick={calcCPM}>Calculate CPM</button>
          </div>

          {/* TAB 1: CPC */}
          <div className={`tab-body ${activeTab === 1 ? "on" : ""}`}>
            <div className="calc-mode">
              <button className={cpcMode === "cpc" ? "on" : ""} onClick={() => changeCpcMode("cpc")}>Find CPC</button>
              <button className={cpcMode === "cost" ? "on" : ""} onClick={() => changeCpcMode("cost")}>Find Cost</button>
              <button className={cpcMode === "clicks" ? "on" : ""} onClick={() => changeCpcMode("clicks")}>Find Clicks</button>
            </div>
            <div className="ig">
              <div>
                <label>Total Ad Spend</label>
                <div className="iw">
                  <span className="pf">$</span>
                  <input type="number" className={`hp ${cpcMode === "cost" ? "rf" : ""}`} readOnly={cpcMode === "cost"} placeholder="2,000" value={cpcCost} onChange={(e) => setCpcCost(e.target.value)} />
                </div>
                <div className="hn">Campaign budget</div>
              </div>
              <div>
                <label>Total Clicks</label>
                <div className="iw">
                  <input type="number" className={cpcMode === "clicks" ? "rf" : ""} readOnly={cpcMode === "clicks"} placeholder="4,000" value={cpcClicks} onChange={(e) => setCpcClicks(e.target.value)} />
                </div>
                <div className="hn">Number of clicks</div>
              </div>
              <div>
                <label>CPC Rate</label>
                <div className="iw">
                  <span className="pf">$</span>
                  <input type="number" step="any" className={`hp ${cpcMode === "cpc" ? "rf" : ""}`} readOnly={cpcMode === "cpc"} placeholder="0.50" value={cpcRate} onChange={(e) => setCpcRate(e.target.value)} />
                </div>
                <div className="hn">Cost per click</div>
              </div>
            </div>
            <button className="btn" onClick={calcCPC}>Calculate CPC</button>
          </div>

          {/* TAB 2: CTR */}
          <div className={`tab-body ${activeTab === 2 ? "on" : ""}`}>
            <div className="calc-mode">
              <button className={ctrMode === "ctr" ? "on" : ""} onClick={() => changeCtrMode("ctr")}>Find CTR</button>
              <button className={ctrMode === "clicks" ? "on" : ""} onClick={() => changeCtrMode("clicks")}>Find Clicks</button>
              <button className={ctrMode === "imp" ? "on" : ""} onClick={() => changeCtrMode("imp")}>Find Impressions</button>
            </div>
            <div className="ig">
              <div>
                <label>Total Clicks</label>
                <div className="iw">
                  <input type="number" className={ctrMode === "clicks" ? "rf" : ""} readOnly={ctrMode === "clicks"} placeholder="2,000" value={ctrClicks} onChange={(e) => setCtrClicks(e.target.value)} />
                </div>
                <div className="hn">Number of clicks</div>
              </div>
              <div>
                <label>Impressions</label>
                <div className="iw">
                  <input type="number" className={ctrMode === "imp" ? "rf" : ""} readOnly={ctrMode === "imp"} placeholder="100,000" value={ctrImp} onChange={(e) => setCtrImp(e.target.value)} />
                </div>
                <div className="hn">Total ad views</div>
              </div>
              <div>
                <label>CTR</label>
                <div className="iw">
                  <input type="number" step="any" className={ctrMode === "ctr" ? "rf" : ""} readOnly={ctrMode === "ctr"} placeholder="2.00" value={ctrRate} onChange={(e) => setCtrRate(e.target.value)} />
                  <span className="pf" style={{ left: "auto", right: "12px" }}>%</span>
                </div>
                <div className="hn">Click-through rate</div>
              </div>
            </div>
            <button className="btn" onClick={calcCTR}>Calculate CTR</button>
          </div>

          {/* RESULTS */}
          {showResults && (
            <div className="res on">
              <div className="res-t">Results</div>
              <div className="rg">
                {[0, 1, 2].map((i) => (
                  <div className="ri" key={i}>
                    <div className="rl">{resultLabels[i]}</div>
                    <div className="rv">{resultValues[i]}</div>
                    <div className="rn">{resultNotes[i]}</div>
                  </div>
                ))}
              </div>
              {benchmark && (
                <div className={`bm on ${benchmark.type}`}>{benchmark.text}</div>
              )}
            </div>
          )}

          {/* SCENARIO */}
          {showScenarios && (
            <div className="sc on">
              <h4>📊 Budget Scenarios</h4>
              <table>
                <thead>
                  <tr>
                    <th>Budget</th>
                    <th>Impressions</th>
                    <th>Est. Reach</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map((s, i) => (
                    <tr key={i} className={s.current ? "cur" : ""}>
                      <td>${fmt(s.budget)}</td>
                      <td>{fmt(s.imp)}</td>
                      <td>~{fmt(s.reach)} people</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CONVERTER */}
          <div className="conv">
            <h4>🔄 CPM ↔ CPC Converter</h4>
            <div className="conv-row">
              <div className="ig-item">
                <label>CPM ($)</label>
                <div className="iw">
                  <span className="pf">$</span>
                  <input type="number" step="any" className="hp" value={convCpm} onChange={(e) => setConvCpm(e.target.value)} />
                </div>
              </div>
              <div className="ig-item">
                <label>Expected CTR (%)</label>
                <div className="iw">
                  <input type="number" step="0.1" value={convCtr} onChange={(e) => setConvCtr(e.target.value)} />
                </div>
              </div>
              <div className="conv-res">
                <span className="sm">Equivalent CPC</span>
                <span>{convCpc}</span>
              </div>
            </div>
            <div className="hn" style={{ marginTop: "6px" }}>
              CPC = CPM ÷ (CTR × 10). Helps you compare CPM vs CPC bidding strategies.
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="mx sec">
        <div className="ct">
          <h2>CPM, CPC & CTR: The Complete Guide for Marketers</h2>

          <h3>What is CPM?</h3>
          <p>CPM stands for <strong>Cost Per Mille</strong> (mille = thousand in Latin). It's how much you pay for 1,000 ad impressions. CPM is the standard pricing model for display advertising, video ads, social media ads, and programmatic campaigns.</p>
          <div className="fb">CPM = (Total Cost ÷ Impressions) × 1,000</div>

          <h3>What is CPC?</h3>
          <p><strong>Cost Per Click</strong> is how much you pay each time someone clicks your ad. CPC is ideal for traffic-driving campaigns where you want qualified visitors on your website. Google Search Ads primarily use CPC bidding.</p>
          <div className="fb">CPC = Total Cost ÷ Number of Clicks</div>

          <h3>What is CTR?</h3>
          <p><strong>Click-Through Rate</strong> measures what percentage of people who see your ad actually click it. A higher CTR means your ad resonates well with the audience. It also directly affects your Quality Score in Google Ads, which influences your ad costs.</p>
          <div className="fb">CTR = (Clicks ÷ Impressions) × 100%</div>

          <h3>How CPM, CPC & CTR Are Connected</h3>
          <p>These three metrics form a triangle. If you know any two, you can calculate the third. The key relationship is: <strong>CPC = CPM ÷ (CTR × 10)</strong>. For example, if your CPM is $10 and your CTR is 2%, your effective CPC is $0.50. This is why improving CTR is one of the most effective ways to lower your cost per click.</p>

          <h3>Average CPM by Industry (2026)</h3>
          <table>
            <thead>
              <tr><th>Industry</th><th>Google Ads</th><th>Meta Ads</th><th>LinkedIn</th></tr>
            </thead>
            <tbody>
              <tr><td>Technology & SaaS</td><td>$4 – $8</td><td>$5 – $12</td><td>$30 – $50</td></tr>
              <tr><td>Finance & Insurance</td><td>$6 – $15</td><td>$8 – $20</td><td>$35 – $60</td></tr>
              <tr><td>E-commerce</td><td>$3 – $6</td><td>$4 – $9</td><td>$20 – $35</td></tr>
              <tr><td>Healthcare</td><td>$4 – $9</td><td>$6 – $14</td><td>$25 – $45</td></tr>
              <tr><td>Education</td><td>$2.5 – $5</td><td>$3 – $7</td><td>$15 – $30</td></tr>
              <tr><td>Real Estate</td><td>$3.5 – $7</td><td>$5 – $10</td><td>$25 – $40</td></tr>
            </tbody>
          </table>

          <h3>5 Ways to Lower Your CPM</h3>
          <p><strong>1. Improve ad relevance.</strong> Platforms reward engaging ads with lower costs. <strong>2. Narrow targeting.</strong> Broad audiences increase competition. <strong>3. A/B test creatives.</strong> Winning ads often have 30-50% lower CPM. <strong>4. Optimize timing.</strong> Off-peak hours mean less competition. <strong>5. Test placements.</strong> Feed ads typically have lower CPMs than Stories or video.</p>

          <h3>When to Use CPM vs CPC Bidding</h3>
          <p>Use CPM when your goal is <strong>brand awareness</strong> — you want maximum visibility. Use CPC when your goal is <strong>website traffic</strong> — you only pay for engaged users. Rule of thumb: if your expected CTR is above 1%, CPM bidding is usually cheaper than CPC. Below 0.5% CTR, CPC protects you from paying for wasted impressions.</p>
        </div>
      </div>

      {/* FAQ */}
      <div className="mx sec">
        <div className="ct">
          <h2>Frequently Asked Questions</h2>
          {[
            {
              q: "What is a good CPM rate?",
              a: 'It depends on industry and platform. Display ads: $3–$10. Social media: $5–$15. Video: $15–$30+. LinkedIn: $30–$50+. A "good" CPM is one that\'s below your industry average while still reaching your target audience effectively.',
            },
            {
              q: "How do I convert CPM to CPC?",
              a: "CPC = CPM ÷ (CTR × 10). For example: CPM $5 with 2% CTR = $0.25 CPC. Use our CPM ↔ CPC converter above for instant calculations.",
            },
            {
              q: "What is the difference between CPM and RPM?",
              a: "CPM is what advertisers pay per 1,000 impressions. RPM is what publishers earn per 1,000 page views. RPM accounts for fill rate and multiple ad slots per page, so the numbers differ. Advertisers track CPM; publishers track RPM.",
            },
            {
              q: "Why is my CPM increasing?",
              a: "Common causes: seasonal competition (Q4 is most expensive), audience fatigue from seeing the same ad too often, targeting overly competitive demographics, or declining ad relevance scores. Refresh your creatives every 2-3 weeks to combat fatigue.",
            },
            {
              q: "What is a good CTR for digital ads?",
              a: "Average CTR varies by platform: Google Search Ads 3-5%, Google Display 0.5-1%, Facebook/Instagram 0.9-1.5%, LinkedIn 0.4-0.6%. A CTR above your platform average means your targeting and creative are working well.",
            },
            {
              q: "Is CPM or CPC better for Facebook Ads?",
              a: "For awareness campaigns (video views, reach), use CPM. For traffic and conversion campaigns, start with CPC to control costs, then switch to CPM once you find a high-CTR ad creative. Many experienced advertisers use CPM bidding with optimized creatives to get cheaper clicks than CPC bidding would provide.",
            },
          ].map((item, i) => (
            <div className="fq" key={i}>
              <div className={`fq-q ${openFaq.has(i) ? "o" : ""}`} onClick={() => toggleFaq(i)}>
                {item.q}
              </div>
              <div className={`fq-a ${openFaq.has(i) ? "o" : ""}`}>{item.a}</div>
            </div>
          ))}
        </div>
      </div>

      <footer>
        <p>© 2026 AdMetrics — Free advertising calculators for digital marketers.</p>
      </footer>
    </>
  );
}
