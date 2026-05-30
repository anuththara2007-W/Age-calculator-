
          function fmt(n) {
            if (n >= 1e12) return (n / 1e12).toFixed(2) + "T";
            if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
            if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
            if (n >= 1e3) return n.toLocaleString();
            return String(Math.round(n));
          }

          function setText(id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
          }

          let birthDate = null;
          const STORAGE_KEY = "chronoage_birth";

          function saveBirth(d) {
            try {
              localStorage.setItem(STORAGE_KEY, d);
            } catch (e) {}
          }
          function loadBirth() {
            try {
              return localStorage.getItem(STORAGE_KEY);
            } catch (e) {
              return null;
            }
          }

          function computeStats(birth, now) {
            const msAlive = now - birth;
            const secsAlive = msAlive / 1000;
            const daysAlive = msAlive / 86400000;
            const yearsFloat = daysAlive / 365.25;
            const yearsFloor = Math.floor(yearsFloat);

            // Next birthday
            const nextBD = new Date(birth);
            nextBD.setFullYear(now.getFullYear());
            if (nextBD <= now) nextBD.setFullYear(now.getFullYear() + 1);
            const daysToNext = Math.ceil((nextBD - now) / 86400000);

            // Fraction of year elapsed (for gauge)
            const prevBD = new Date(nextBD);
            prevBD.setFullYear(nextBD.getFullYear() - 1);
            const fracYear = (now - prevBD) / (nextBD - prevBD);

            return {
              msAlive,
              secsAlive,
              daysAlive,
              yearsFloat,
              yearsFloor,
              daysToNext,
              fracYear,
              heartbeats: secsAlive * 1.1, // ~66 bpm
              breaths: secsAlive * 0.267, // ~16/min
              hoursSlept: daysAlive * 8,
              sunsets: daysAlive,
              moonOrbits: daysAlive / 27.32,
              dreams: daysAlive * 5,
              distanceKm: daysAlive * 365.25 * 940, // ~940 km/day Earth orbit
            };
          }

          function updateHero(s) {
            const yr = s.yearsFloat.toFixed(9);
            setText("heroAge", yr);
            setText("heroDays", fmt(s.daysAlive));
            setText("heroSeconds", fmt(s.secsAlive));
            setText("heroNextBirthday", s.daysToNext + "d");
            setText("heroPulse", s.daysToNext + " days");
            setText("heroGaugeLabel", "AGE / " + s.yearsFloor);

            const circ = 2 * Math.PI * 118;
            const offset = circ - s.fracYear * circ;
            const gauge = document.getElementById("heroGauge");
            if (gauge) {
              gauge.setAttribute("stroke-dasharray", circ.toFixed(1));
              gauge.setAttribute("stroke-dashoffset", offset.toFixed(1));
            }
          }

          function updateMotion(s) {
            setText("motionHeartbeats", fmt(s.heartbeats));
            setText("motionBreaths", fmt(s.breaths));
            setText("motionSleep", fmt(s.hoursSlept));
            setText("motionDistance", fmt(s.distanceKm) + " km");
            setText("motionSunsets", fmt(s.sunsets));
            setText("motionMoon", s.moonOrbits.toFixed(1));
            setText("motionDreams", fmt(s.dreams));
            setText("motionSeconds", fmt(s.secsAlive));

            const pct = Math.min(s.yearsFloat / 80, 1);
            const pctTxt = (pct * 100).toFixed(1) + "%";
            setText("motionGaugeText", pctTxt);

            const circ = 2 * Math.PI * 90;
            const gauge = document.getElementById("motionGauge");
            if (gauge) {
              gauge.setAttribute("stroke-dasharray", circ.toFixed(1));
              gauge.setAttribute(
                "stroke-dashoffset",
                (circ - pct * circ).toFixed(1),
              );
            }
          }

          function updateExistence(s) {
            const avgLife = 79;
            const humanHistory = 300000;
            const earthAge = 4540000000;

            const lifePct = Math.min(s.yearsFloat / avgLife, 1);
            setText("existLife", (lifePct * 100).toFixed(1) + "%");

            const humanPct = Math.min(s.yearsFloat / humanHistory, 1) * 100;
            setText("existHumanity", humanPct.toFixed(8) + "%");
            const humanBar = document.getElementById("existHumanBar");
            if (humanBar)
              humanBar.style.width = Math.min(humanPct * 1e4, 100) + "%";

            const earthPct = (s.yearsFloat / earthAge) * 100;
            setText("existEarth", earthPct.toFixed(10) + "%");
            const earthBar = document.getElementById("existEarthBar");
            if (earthBar)
              earthBar.style.width = Math.min(earthPct * 1e7, 100) + "%";

            // Life ring
            const circ = 2 * Math.PI * 128;
            const bar = document.getElementById("existLifeBar");
            if (bar) {
              bar.setAttribute("stroke-dasharray", circ.toFixed(1));
              bar.setAttribute(
                "stroke-dashoffset",
                (circ - lifePct * circ).toFixed(1),
              );
            }

            const cosmicPct = (s.yearsFloat / 13.8e9) * 100;
            setText(
              "existComparison",
              "Your life is " +
                cosmicPct.toFixed(12) +
                "% of the age of the universe.",
            );
          }

          function updateOrigin(birth) {
            const days = [
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ];
            const months = [
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December",
            ];
            const seasons = ["Winter", "Spring", "Summer", "Autumn"];
            const m = birth.getMonth();
            const d = birth.getDate();
            const y = birth.getFullYear();

            const seasonIdx = m < 3 ? 0 : m < 6 ? 1 : m < 9 ? 2 : 3;
            const dayOfYear = Math.floor((birth - new Date(y, 0, 0)) / 86400000);
            const daysInYear = y % 4 === 0 ? 366 : 365;
            const yearProg = ((dayOfYear / daysInYear) * 100).toFixed(1) + "%";
            const decade = Math.floor(y / 10) * 10 + "s";

            const launchDate = new Date(2025, 0, 1);
            const ageAtLaunch = (
              (launchDate - birth) /
              (365.25 * 86400000)
            ).toFixed(1);
            const daysAlive = Math.floor((Date.now() - birth) / 86400000);

            setText("originDate", months[m] + " " + d + ", " + y);
            setText("originWeekday", days[birth.getDay()]);
            setText("originSeason", seasons[seasonIdx]);
            setText("originDecade", decade);
            setText("originYearProgress", yearProg);
            setText("originDayOfYear", "#" + dayOfYear + " of " + daysInYear);
            setText("originAgeAt", ageAtLaunch + " yrs");
            setText("originDaysAlive", fmt(daysAlive) + " days");
          }

          function updateArchive(s) {
            const avgLife = 79;
            const humanHistory = 300000;
            const earthAge = 4540000000;

            const lifeRatio = ((s.yearsFloat / avgLife) * 100).toFixed(2) + "%";
            const humanRatio =
              ((s.yearsFloat / humanHistory) * 100).toFixed(8) + "%";
            const earthRatio = ((s.yearsFloat / earthAge) * 100).toFixed(12) + "%";

            setText("archiveLifeRatio", lifeRatio);
            setText("archiveHumanRatio", humanRatio);
            setText("archiveEarthRatio", earthRatio);
            setText(
              "archiveNote",
              "In the time you have been alive, Earth completed " +
                s.yearsFloat.toFixed(2) +
                " orbits around the Sun. " +
                "Your heartbeat has fired approximately " +
                fmt(s.heartbeats) +
                " times.",
            );
          }

          function buildTimeline(birth) {
            const rail = document.getElementById("timelineRail");
            const hRail = document.getElementById("historyRail");
            if (!rail || !hRail) return;
            rail.innerHTML = "";
            hRail.innerHTML = "";

            const y = birth.getFullYear();
            const now = new Date();
            const milestones = [
              { label: "Birth", year: y, note: "Your first breath." },
              {
                label: "First Decade",
                year: y + 10,
                note: "Ten orbits completed.",
              },
              {
                label: "Coming of Age",
                year: y + 18,
                note: "Adult threshold crossed.",
              },
              {
                label: "Quarter Century",
                year: y + 25,
                note: "25 years of motion.",
              },
              { label: "Third Decade", year: y + 30, note: "Thirty orbits." },
              {
                label: "Half Century",
                year: y + 50,
                note: "Fifty years of existence.",
              },
              {
                label: "Saturn Return",
                year: y + 29,
                note: "Saturn completes its first orbit since your birth.",
              },
              {
                label: "Retirement",
                year: y + 65,
                note: "Conventional end of working life.",
              },
            ];

            milestones.forEach((m) => {
              const past = m.year <= now.getFullYear();
              const card = document.createElement("article");
              card.className = "timeline-card metric-card panel";
              card.innerHTML = `
            <div class="metric-label">${m.label}</div>
            <div class="metric-value">${m.year}</div>
            <div class="metric-note">${m.note}</div>
            <div style="margin-top:.8rem;font-size:.7rem;font-family:var(--mono);color:${past ? "var(--accent-alt)" : "var(--faint)"};letter-spacing:.1em">
              ${past ? "✓ PASSED" : "◦ UPCOMING"}
            </div>`;
              rail.appendChild(card);
            });

            // History events
            const events = [
              { year: 1969, label: "Moon Landing", note: "Apollo 11, July 20." },
              { year: 1991, label: "WWW Born", note: "Tim Berners-Lee." },
              { year: 2001, label: "9/11", note: "New York, Sept 11." },
              { year: 2007, label: "iPhone", note: "Steve Jobs, Jan 9." },
              { year: 2020, label: "COVID-19", note: "Global pandemic." },
              { year: 1989, label: "Berlin Wall", note: "Nov 9, 1989." },
              { year: 2008, label: "Financial Crisis", note: "Global collapse." },
              {
                year: 1997,
                label: "Dolly the Sheep",
                note: "First mammal cloned.",
              },
            ];

            events.forEach((e) => {
              const alive = e.year >= y;
              const card = document.createElement("article");
              card.className = "metric-card panel";
              card.style.cssText = "padding:1.1rem 1.15rem;background:var(--bg-3)";
              card.innerHTML = `
            <div class="metric-label">${e.year}</div>
            <div class="metric-value" style="font-size:1rem">${e.label}</div>
            <div class="metric-note">${e.note}${alive ? ' <span style="color:var(--accent-alt);font-size:.7rem">YOU WERE ALIVE</span>' : ""}</div>`;
              hRail.appendChild(card);
            });
          }

          function updateFuture() {
            const futureEl = document.getElementById("futureInput");
            if (!futureEl || !birthDate) return;
            const futureVal = futureEl.value;
            if (!futureVal) return;

            const futureD = new Date(futureVal + "T00:00:00");
            const now = new Date();
            if (futureD <= now) {
              setText("futureStatus", "Please choose a future date.");
              return;
            }
            setText("futureStatus", "");

            const msAtFuture = futureD - birthDate;
            const yearsAtFuture = msAtFuture / (365.25 * 86400000);
            const daysAhead = (futureD - now) / 86400000;
            const hbAhead = daysAhead * 86400 * 1.1;
            const moonAhead = daysAhead / 27.32;
            const revs = daysAhead / 365.25;

            setText("futureAge", yearsAtFuture.toFixed(4) + " yrs");
            setText("futureDays", fmt(daysAhead) + " days");
            setText("futureHeartbeats", fmt(hbAhead));
            setText("futureMoon", moonAhead.toFixed(1));
            setText("futureRevolutions", revs.toFixed(2));

            // Milestone
            const milestoneAge = Math.floor(yearsAtFuture / 10) * 10;
            setText(
              "futureMilestone",
              yearsAtFuture >= milestoneAge
                ? "You will have passed your " + milestoneAge + "-year milestone."
                : "Approaching your " + milestoneAge + "-year milestone.",
            );
          }

          const PLANETS = [
            {
              name: "Mercury",
              period: 0.2408,
              color: "#9e9e9e",
              size: 6,
              orbit: 60,
            },
            { name: "Venus", period: 0.6152, color: "#e8c97a", size: 9, orbit: 90 },
            { name: "Earth", period: 1, color: "#4f9cf9", size: 10, orbit: 120 },
            { name: "Mars", period: 1.8809, color: "#e06040", size: 7, orbit: 155 },
            {
              name: "Jupiter",
              period: 11.862,
              color: "#c8a06e",
              size: 22,
              orbit: 200,
            },
            {
              name: "Saturn",
              period: 29.457,
              color: "#d4b882",
              size: 18,
              orbit: 250,
            },
            {
              name: "Uranus",
              period: 84.011,
              color: "#7de8e8",
              size: 13,
              orbit: 295,
            },
            {
              name: "Neptune",
              period: 164.8,
              color: "#4169e1",
              size: 12,
              orbit: 330,
            },
          ];

          function buildPlanets(yearsFloat) {
            const list = document.getElementById("planetList");
            if (!list) return;
            list.innerHTML = "";
            PLANETS.forEach((p) => {
              const ageOnPlanet = (yearsFloat / p.period).toFixed(2);
              const btn = document.createElement("button");
              btn.className = "planet-pill";
              btn.innerHTML = `<span>${p.name}</span><span>${ageOnPlanet} yrs</span>`;
              btn.addEventListener("click", () => {
                document
                  .querySelectorAll(".planet-pill")
                  .forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                setText("planetName", p.name);
                setText("planetAge", ageOnPlanet + " yrs");
                setText(
                  "planetNote",
                  "On " +
                    p.name +
                    ", one year lasts " +
                    p.period.toFixed(2) +
                    " Earth years.",
                );
                setText("planetPeriod", p.period.toFixed(4) + " Earth yrs");
                setText("planetScale", (1 / p.period).toFixed(4) + "×");
                setText("planetClass", p.name.toUpperCase());
              });
              list.appendChild(btn);
            });
          }

          let solarAnim = null;
          function startSolarCanvas() {
            const canvas = document.getElementById("solarCanvas");
            if (!canvas) return;
            const frame = canvas.parentElement;

            function resize() {
              canvas.width = frame.offsetWidth;
              canvas.height = frame.offsetHeight;
            }
            resize();
            window.addEventListener("resize", resize);

            function draw(t) {
              const ctx = canvas.getContext("2d");
              const W = canvas.width,
                H = canvas.height;
              ctx.clearRect(0, 0, W, H);

              const cx = W / 2,
                cy = H / 2;
              const scale = Math.min(W, H) / 780;

              // Sun
              ctx.beginPath();
              ctx.arc(cx, cy, 18 * scale, 0, Math.PI * 2);
              const sunGrad = ctx.createRadialGradient(
                cx,
                cy,
                0,
                cx,
                cy,
                18 * scale,
              );
              sunGrad.addColorStop(0, "#fff7e0");
              sunGrad.addColorStop(1, "#ffd060");
              ctx.fillStyle = sunGrad;
              ctx.fill();

              PLANETS.forEach((p) => {
                const r = p.orbit * scale;
                const speed = (1 / p.period) * 0.0002;
                const angle = t * speed;
                const px = cx + r * Math.cos(angle);
                const py = cy + r * Math.sin(angle);

                // Orbit ring
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(0,0,0,0.05)";
                ctx.lineWidth = 1;
                ctx.stroke();

                // Planet
                ctx.beginPath();
                ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();

                // Label
                ctx.fillStyle = "rgba(0,0,0,0.45)";
                ctx.font = `${Math.round(9 * scale)}px DM Mono, monospace`;
                ctx.fillText(p.name, px + (p.size + 3) * scale, py + 3 * scale);
              });

              solarAnim = requestAnimationFrame(draw);
            }
            if (solarAnim) cancelAnimationFrame(solarAnim);
            solarAnim = requestAnimationFrame(draw);
          }

          function setupReveal() {
            const els = document.querySelectorAll(".reveal");
            const obs = new IntersectionObserver(
              (entries) => {
                entries.forEach((e) => {
                  if (e.isIntersecting) {
                    e.target.classList.add("is-visible");
                  }
                });
              },
              { threshold: 0.1 },
            );
            els.forEach((el) => obs.observe(el));
          }

          function tickClock() {
            const el = document.getElementById("siteClock");
            if (el)
              el.textContent = new Date().toLocaleTimeString("en-US", {
                hour12: false,
              });
          }

          function tick() {
            if (!birthDate) return;
            const now = new Date();
            const s = computeStats(birthDate, now);
            updateHero(s);
            updateMotion(s);
            updateExistence(s);
            updateArchive(s);
            setText("footerYear", now.getFullYear());
          }

          function activate(birth) {
            birthDate = birth;
            document.body.classList.add("has-birth");
            const now = new Date();
            const s = computeStats(birth, now);
            tick();
            updateOrigin(birth);
            buildTimeline(birth);
            buildPlanets(s.yearsFloat);
            startSolarCanvas();
            document.getElementById("birthNote").textContent =
              "Observatory active.";
            document.getElementById("birthNote").style.color = "var(--accent-alt)";
          }

          function reset() {
            birthDate = null;
            document.body.classList.remove("has-birth");
            try {
              localStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            document.getElementById("birthInput").value = "";
            document.getElementById("birthNote").textContent =
              "Enter your birth date to unlock the observatory.";
            document.getElementById("birthNote").style.color = "";
            if (solarAnim) {
              cancelAnimationFrame(solarAnim);
              solarAnim = null;
            }
            [
              "heroAge",
              "heroDays",
              "heroSeconds",
              "heroNextBirthday",
              "heroPulse",
              "motionHeartbeats",
              "motionBreaths",
              "motionSleep",
              "motionDistance",
              "motionSunsets",
              "motionMoon",
              "motionDreams",
              "motionSeconds",
              "existLife",
              "existHumanity",
              "existEarth",
              "existComparison",
              "archiveLifeRatio",
              "archiveHumanRatio",
              "archiveEarthRatio",
              "archiveNote",
            ].forEach((id) => setText(id, "—"));
          }

          document.getElementById("birthForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const val = document.getElementById("birthInput").value;
            if (!val) return;
            const birth = new Date(val + "T00:00:00");
            if (birth >= new Date()) {
              document.getElementById("birthNote").textContent =
                "Birth date must be in the past.";
              return;
            }
            saveBirth(val);
            activate(birth);
          });

          document.querySelectorAll("[data-reset-birth]").forEach((btn) => {
            btn.addEventListener("click", reset);
          });

          document
            .getElementById("futureInput")
            .addEventListener("change", updateFuture);

          setupReveal();
          setInterval(tick, 1000);
          setInterval(tickClock, 1000);
          tickClock();

          // Restore from storage
          const saved = loadBirth();
          if (saved) {
            document.getElementById("birthInput").value = saved;
            const birth = new Date(saved + "T00:00:00");
            if (birth < new Date()) activate(birth);
          }
  