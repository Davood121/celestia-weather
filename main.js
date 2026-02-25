import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ─── Renderer ────────────────────────────────────────────────────────────────
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.setClearColor(0x000000, 0); // fully transparent — no 3D background
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 4, 20);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.04;
controls.autoRotate = true; controls.autoRotateSpeed = 0.4;
controls.enablePan = false;
controls.minDistance = 8; controls.maxDistance = 35;
controls.maxPolarAngle = Math.PI * 0.75; controls.minPolarAngle = Math.PI * 0.1;

// ─── Lights ──────────────────────────────────────────────────────────────────
const ambient = new THREE.AmbientLight(0x3355aa, 0.5); scene.add(ambient);
const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
keyLight.position.set(10, 20, 10); scene.add(keyLight);
const fillLight = new THREE.PointLight(0x5ba3ff, 2, 80);
fillLight.position.set(-10, 5, -10); scene.add(fillLight);

// ─── Starfield ────────────────────────────────────────────────────────────────
function createStars() {
    const geo = new THREE.BufferGeometry();
    const count = 2500;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 300;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.55 });
    const stars = new THREE.Points(geo, mat);
    stars.name = 'stars';
    scene.add(stars);
}
createStars();

// Grid removed — transparent background mode

// ─── Weather State ────────────────────────────────────────────────────────────
let weatherGroup = new THREE.Group(); scene.add(weatherGroup);
let rainPoints = null, snowPoints = null, rainGeo = null, snowGeo = null;
const clock = new THREE.Clock();

function clearScene() {
    scene.remove(weatherGroup);
    weatherGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    weatherGroup = new THREE.Group(); scene.add(weatherGroup);
    if (rainPoints) { scene.remove(rainPoints); rainPoints.geometry.dispose(); rainPoints = null; }
    if (snowPoints) { scene.remove(snowPoints); snowPoints.geometry.dispose(); snowPoints = null; }
    ambient.color.setHex(0x3355aa); ambient.intensity = 0.5;
    keyLight.color.setHex(0xffffff);
    scene.fog = null; // no fog — keep background transparent
    renderer.setClearColor(0x000000, 0);
}

// ─── CLEAR ────────────────────────────────────────────────────────────────────
function buildSun() {
    clearScene();
    ambient.color.setHex(0xffffaa); ambient.intensity = 0.6;
    keyLight.color.setHex(0xffeeaa);

    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(3, 64, 64),
        new THREE.MeshStandardMaterial({ color: 0xffdd33, emissive: 0xff9900, emissiveIntensity: 2, roughness: 0.2 })
    );
    weatherGroup.add(sun);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(3.6, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.12, side: THREE.BackSide }));
    weatherGroup.add(glow);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(5.5, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffcc44, transparent: true, opacity: 0.05, side: THREE.BackSide }));
    weatherGroup.add(halo);

    function addRing(radius, tube, color, rx, ry) {
        const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 120), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25 }));
        m.rotation.x = rx; m.rotation.y = ry; weatherGroup.add(m); return m;
    }
    const r1 = addRing(5.5, 0.04, 0xffcc44, Math.PI / 2, 0);
    const r2 = addRing(6.5, 0.03, 0xff9900, 1, 0.5);
    const r3 = addRing(7.8, 0.02, 0xffbb00, 0.3, 1.2);
    const sl = new THREE.PointLight(0xffbb44, 4, 60); weatherGroup.add(sl);

    weatherGroup.userData.update = t => {
        sun.rotation.y += 0.004;
        r1.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.15;
        r1.rotation.z = Math.cos(t * 0.4) * 0.1;
        r2.rotation.x = Math.sin(t * 0.7) * 0.3; r2.rotation.y = t * 0.3;
        r3.rotation.y = -t * 0.2; r3.rotation.x = Math.cos(t * 0.6) * 0.2;
    };
}

// ─── CLOUD BUILDER ────────────────────────────────────────────────────────────
function makeCloud(scale = 1, opacity = 0.85) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xddeeff, roughness: 1, transparent: true, opacity });
    [{ p: [0, 0, 0], r: 1.8 }, { p: [2.2, .3, 0], r: 1.4 }, { p: [-2.2, .2, 0], r: 1.3 },
    { p: [1, 1.3, 0], r: 1 }, { p: [-.8, 1.1, 0], r: .9 }, { p: [0, .2, 1.5], r: 1.2 }, { p: [0, .2, -1.5], r: 1.1 }]
        .forEach(b => { const m = new THREE.Mesh(new THREE.SphereGeometry(b.r, 12, 12), mat); m.position.set(...b.p); group.add(m); });
    group.scale.setScalar(scale);
    return group;
}

// ─── CLOUDY ───────────────────────────────────────────────────────────────────
function buildClouds(dark = false) {
    clearScene();
    ambient.color.setHex(dark ? 0x223366 : 0x5577bb); ambient.intensity = dark ? 0.4 : 0.55;
    const cfgs = [
        { pos: [-4, 2, -3], scale: 1.1, op: 0.88 }, { pos: [4, 0, -2], scale: 0.85, op: 0.82 },
        { pos: [0, 4, -5], scale: 1.3, op: 0.7 }, { pos: [-7, -1, 2], scale: 0.7, op: 0.6 }, { pos: [7, 1, 1], scale: 0.9, op: 0.65 }
    ];
    const clouds = cfgs.map(c => { const cl = makeCloud(c.scale, c.op); cl.position.set(...c.pos); weatherGroup.add(cl); return cl; });
    weatherGroup.userData.update = t => {
        clouds.forEach((c, i) => { c.position.y += Math.sin(t * .5 + i) * .002; c.position.x += Math.cos(t * .3 + i) * .001; });
    };
}

// ─── RAIN ─────────────────────────────────────────────────────────────────────
function buildRain() {
    buildClouds(true);
    ambient.color.setHex(0x112244); ambient.intensity = 0.3;
    const count = 5000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - .5) * 30; pos[i * 3 + 1] = Math.random() * 25 - 5; pos[i * 3 + 2] = (Math.random() - .5) * 30;
        vel[i] = .25 + Math.random() * .35;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    rainPoints = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x88bbff, size: 0.07, transparent: true, opacity: 0.55 }));
    rainGeo = geo; rainPoints.userData.vel = vel; scene.add(rainPoints);
    const prev = weatherGroup.userData.update;
    weatherGroup.userData.update = t => {
        if (prev) prev(t);
        const p = rainGeo.attributes.position.array;
        for (let i = 0; i < count; i++) { p[i * 3 + 1] -= vel[i]; if (p[i * 3 + 1] < -8) p[i * 3 + 1] = 18; }
        rainGeo.attributes.position.needsUpdate = true;
    };
}

// ─── SNOW ─────────────────────────────────────────────────────────────────────
function buildSnow() {
    buildClouds(false);
    ambient.color.setHex(0x8899cc); ambient.intensity = 0.65;
    const count = 2500;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = [];
    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - .5) * 30; pos[i * 3 + 1] = Math.random() * 25 - 5; pos[i * 3 + 2] = (Math.random() - .5) * 30;
        vel.push({ y: .02 + Math.random() * .04, x: (Math.random() - .5) * .015, z: (Math.random() - .5) * .015 });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snowPoints = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xddeeff, size: 0.18, transparent: true, opacity: 0.85 }));
    snowGeo = geo; scene.add(snowPoints);
    const prev = weatherGroup.userData.update;
    weatherGroup.userData.update = t => {
        if (prev) prev(t);
        const p = snowGeo.attributes.position.array;
        for (let i = 0; i < count; i++) {
            p[i * 3] += vel[i].x + Math.sin(t * .5 + i) * .003; p[i * 3 + 1] -= vel[i].y; p[i * 3 + 2] += vel[i].z;
            if (p[i * 3 + 1] < -8) p[i * 3 + 1] = 18;
        }
        snowGeo.attributes.position.needsUpdate = true;
    };
}

function applyWeatherCode(code) {
    if (code === 0 || code === 1) buildSun();
    else if ([2, 3, 45, 48].includes(code)) buildClouds(false);
    else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) buildRain();
    else if ([71, 73, 75, 77, 85, 86].includes(code)) buildSnow();
    else buildClouds(false);
}

// ─── Animate ──────────────────────────────────────────────────────────────────
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    const t = clock.getElapsedTime();
    const stars = scene.getObjectByName('stars');
    if (stars) { stars.rotation.y = t * 0.01; stars.rotation.x = t * 0.003; }
    if (weatherGroup?.userData?.update) weatherGroup.userData.update(t);
    fillLight.intensity = 1.8 + Math.sin(t * 0.8) * 0.4;
    renderer.render(scene, camera);
}
animate();
buildSun();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ─── Chart Setup ──────────────────────────────────────────────────────────────
let tempChart = null;

function buildChart(labels, data) {
    const ctx = document.getElementById('tempChart').getContext('2d');
    if (tempChart) tempChart.destroy();
    tempChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: '°C',
                data,
                borderColor: 'rgba(91,163,255,0.85)',
                backgroundColor: 'rgba(91,163,255,0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 3,
                pointBackgroundColor: '#5ba3ff',
                borderWidth: 2,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: 'rgba(200,220,255,0.35)', font: { size: 10 } }, grid: { color: 'rgba(91,163,255,0.05)' } },
                y: { ticks: { color: 'rgba(200,220,255,0.35)', font: { size: 10 } }, grid: { color: 'rgba(91,163,255,0.05)' } }
            }
        }
    });
}

// ─── Weather Descriptions ─────────────────────────────────────────────────────
function codeToDesc(code) {
    if (code === 0) return 'Clear Sky ☀️';
    if ([1, 2].includes(code)) return 'Partly Cloudy 🌤';
    if (code === 3) return 'Overcast ☁️';
    if ([45, 48].includes(code)) return 'Foggy 🌫';
    if ([51, 53, 55].includes(code)) return 'Light Drizzle 🌦';
    if ([56, 57].includes(code)) return 'Freezing Drizzle 🌧';
    if ([61, 63, 65].includes(code)) return 'Rain 🌧';
    if ([66, 67].includes(code)) return 'Freezing Rain 🌨';
    if ([71, 73, 75, 77].includes(code)) return 'Snowfall ❄️';
    if ([80, 81, 82].includes(code)) return 'Rain Showers 🌦';
    if ([85, 86].includes(code)) return 'Snow Showers 🌨';
    if (code === 95) return 'Thunderstorm ⛈';
    if ([96, 99].includes(code)) return 'Hail Storm ⛈';
    return 'Mixed Conditions ⛅';
}
function codeToIcon(code) {
    if (code === 0 || code === 1) return '☀️';
    if (code === 2 || code === 3) return '⛅';
    if ([45, 48].includes(code)) return '🌫';
    if ([51, 53, 55, 56, 57].includes(code)) return '🌦';
    if ([61, 63, 65, 66, 67].includes(code)) return '🌧';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️';
    if ([80, 81, 82].includes(code)) return '🌦';
    if ([95, 96, 99].includes(code)) return '⛈';
    return '⛅';
}

// ─── API Fetch ────────────────────────────────────────────────────────────────
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const weatherCard = document.getElementById('weather-card');
const nasaCard = document.getElementById('nasa-card');
const forecastCard = document.getElementById('forecast-card');
const chartCard = document.getElementById('chart-card');
const errMsg = document.getElementById('error-message');

// ── Fetch with hard timeout ───────────────────────────────────────────────────
function fetchWithTimeout(url, opts = {}, ms = 6000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { ...opts, signal: ctrl.signal })
        .then(r => { clearTimeout(timer); return r; })
        .catch(e => { clearTimeout(timer); throw e.name === 'AbortError' ? new Error('Request timed out – check your connection') : e; });
}

// ── Loading state helpers ─────────────────────────────────────────────────────
function setLoading(on) {
    if (on) {
        searchBtn.disabled = true;
        searchBtn.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite"></span>';
    } else {
        searchBtn.disabled = false;
        searchBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
    }
}

// ─── Main Weather Fetch ───────────────────────────────────────────────────────
async function fetchWeather(city) {
    errMsg.classList.add('hidden');
    setLoading(true);
    try {
        let lat, lon, label;

        // ── Detect pincode / postal code ─────────────────────────────────────
        // Must contain at least one digit — prevents city names like "London" from matching
        const isPincode = /^\d{4,10}$/.test(city.trim()) ||           // pure digits:  110001, 90210
            /^[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}$/i.test(city.trim()); // UK: SW1A 2AA

        if (isPincode) {
            // Nominatim — free global postal code lookup
            const nomRes = await fetchWithTimeout(
                `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(city.trim())}&format=json&limit=1&addressdetails=1`,
                { headers: { 'Accept-Language': 'en', 'User-Agent': 'CelestiaWeatherApp/1.0' } },
                7000  // Nominatim can be slightly slower
            );
            const nomData = await nomRes.json();
            if (!nomData.length) throw new Error(`Pincode "${city}" not found`);
            lat = parseFloat(nomData[0].lat);
            lon = parseFloat(nomData[0].lon);
            const addr = nomData[0].address;
            const parts = [addr.village || addr.town || addr.city || addr.county || '', addr.state || '', addr.country || ''].filter(Boolean);
            label = parts.join(', ') + `  (📮 ${city.trim()})`;

        } else {
            // Open-Meteo geocoding for city names
            const gRes = await fetchWithTimeout(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
            );
            const gData = await gRes.json();
            if (!gData.results?.length) throw new Error('City not found');
            const loc = gData.results[0];
            lat = loc.latitude; lon = loc.longitude;
            label = `${loc.name}, ${loc.country}`;
        }

        // Store for layer switcher
        currentLat = lat; currentLon = lon;

        // ── Fire weather fetch — now with timeout ────────────────────────────
        const wRes = await fetchWithTimeout(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
            `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,cloud_cover,uv_index` +
            `&hourly=temperature_2m&daily=weather_code,temperature_2m_max,temperature_2m_min` +
            `&timezone=auto&forecast_days=7`
        );
        const wData = await wRes.json();
        const cur = wData.current;
        const daily = wData.daily;
        const timezone = wData.timezone || 'UTC';

        // ── Update UI immediately ────────────────────────────────────────────
        const localTime = new Date().toLocaleTimeString('en-GB', { timeZone: timezone, hour: '2-digit', minute: '2-digit' });
        document.getElementById('local-time').textContent = `🕐 ${localTime} local`;
        document.getElementById('city-name').textContent = label;
        document.getElementById('temperature').textContent = Math.round(cur.temperature_2m);
        document.getElementById('humidity').textContent = `${cur.relative_humidity_2m}%`;
        document.getElementById('wind').textContent = `${cur.wind_speed_10m} km/h`;
        document.getElementById('cloud').textContent = `${cur.cloud_cover ?? '--'}%`;
        document.getElementById('uv').textContent = cur.uv_index ?? '--';
        document.getElementById('weather-description').textContent = codeToDesc(cur.weather_code);
        weatherCard.classList.remove('hidden');

        // Restore button ASAP — user can search again
        setLoading(false);

        // ── Kick off 3D scene & map (non-blocking) ───────────────────────────
        applyWeatherCode(cur.weather_code);
        updateWindyMap(lat, lon);

        // ── 7-day forecast ───────────────────────────────────────────────────
        const forecastEl = document.getElementById('forecast-days');
        forecastEl.innerHTML = '';
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        daily.time.forEach((dateStr, i) => {
            const d = new Date(dateStr);
            const div = document.createElement('div');
            div.className = 'forecast-day';
            div.innerHTML = `
                <span class="fc-day">${i === 0 ? 'Today' : days[d.getDay()]}</span>
                <span class="fc-icon">${codeToIcon(daily.weather_code[i])}</span>
                <span class="fc-hi">${Math.round(daily.temperature_2m_max[i])}°</span>
                <span class="fc-lo">${Math.round(daily.temperature_2m_min[i])}°</span>
            `;
            forecastEl.appendChild(div);
        });
        forecastCard.classList.remove('hidden');

        // ── Hourly chart ─────────────────────────────────────────────────────
        const chartLabels = wData.hourly.time.slice(0, 24).map(t => t.slice(11, 16));
        buildChart(chartLabels, wData.hourly.temperature_2m.slice(0, 24));
        chartCard.classList.remove('hidden');

        // ── AI briefing (instant — no network needed) ────────────────────────
        if (typeof window.showAIBriefing === 'function') {
            window.showAIBriefing(label, cur, daily);
        }

        // ── NASA (slow — fire & forget in background) ────────────────────────
        fetchNASA(lat, lon);

    } catch (err) {
        console.error(err);
        setLoading(false);
        errMsg.textContent = `⚠️ ${err.message || 'Could not fetch weather'}`;
        errMsg.classList.remove('hidden');
        setTimeout(() => errMsg.classList.add('hidden'), 5000);
    }
}


async function fetchNASA(lat, lon) {
    try {
        const today = new Date();
        const end = today.toISOString().slice(0, 10).replace(/-/g, '');
        today.setDate(today.getDate() - 2);
        const start = today.toISOString().slice(0, 10).replace(/-/g, '');

        const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,T2M,QV2M,WS10M&community=RE&longitude=${lon}&latitude=${lat}&start=${start}&end=${end}&format=JSON`;
        const res = await fetch(url);
        const data = await res.json();
        const params = data.properties.parameter;

        const dates = Object.keys(params.T2M).sort();
        const latest = dates[dates.length - 1];

        const solar = params.ALLSKY_SFC_SW_DWN[latest];
        const temp = params.T2M[latest];
        const humid = params.QV2M[latest];
        const wind = params.WS10M[latest];

        document.getElementById('nasa-solar').textContent = solar !== -999 ? `${solar.toFixed(1)} W/m²` : 'N/A';
        document.getElementById('nasa-temp').textContent = temp !== -999 ? `${temp.toFixed(1)}°C` : 'N/A';
        document.getElementById('nasa-humid').textContent = humid !== -999 ? `${humid.toFixed(2)} g/kg` : 'N/A';
        document.getElementById('nasa-wind').textContent = wind !== -999 ? `${wind.toFixed(1)} m/s` : 'N/A';
        nasaCard.classList.remove('hidden');
    } catch (e) {
        console.warn('NASA POWER fetch failed:', e);
    }
}

// ─── Windy Map Updater ────────────────────────────────────────────────────────
function updateWindyMap(lat, lon, overlay = 'rain', product = 'ecmwf') {
    const iframe = document.getElementById('windy-map');
    iframe.src = `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&detailLat=${lat}&detailLon=${lon}&width=100%25&height=450&zoom=5&level=surface&overlay=${overlay}&product=${product}&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C&radarRange=-1`;
}

// ─── Layer Switcher ───────────────────────────────────────────────────────────
let currentLat = 51.5, currentLon = -0.12;

document.querySelectorAll('.layer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.layer-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updateWindyMap(currentLat, currentLon, btn.dataset.overlay, btn.dataset.product);
    });
});

// ─── Search ───────────────────────────────────────────────────────────────────
searchBtn.addEventListener('click', () => { const q = cityInput.value.trim(); if (q) fetchWeather(q); });
cityInput.addEventListener('keydown', e => { if (e.key === 'Enter') { const q = cityInput.value.trim(); if (q) fetchWeather(q); } });

// ── Auto-detect location on startup ──────────────────────────────────────────
async function fetchWeatherByCoords(lat, lon) {
    // Reverse geocode to get city name via Nominatim
    try {
        const res = await fetchWithTimeout(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`,
            { headers: { 'User-Agent': 'CelestiaWeatherApp/1.0' } },
            6000
        );
        const data = await res.json();
        const addr = data.address;
        const city = addr.city || addr.town || addr.village || addr.county || addr.state || 'Mumbai';
        fetchWeather(city);
    } catch {
        fetchWeather('Mumbai'); // fallback
    }
}

function startWithLocation() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
            () => fetchWeather('Mumbai'), // denied or unavailable → use Mumbai
            { timeout: 6000, maximumAge: 300000 }
        );
    } else {
        fetchWeather('Mumbai');
    }
}

startWithLocation();


// ════════════════════════════════════════════════════════════
//  AI GUIDE POPUP
// ════════════════════════════════════════════════════════════
const aiFab = document.getElementById('ai-fab');
const aiPopup = document.getElementById('ai-popup');
const aiClose = document.getElementById('ai-close');
const aiTextEl = document.getElementById('ai-text');
const aiChipsEl = document.getElementById('ai-chips');
const aiStatus = document.getElementById('ai-status');

let typingTimer = null;

// Toggle popup open/close
aiFab.addEventListener('click', () => {
    aiPopup.classList.toggle('hidden');
});
aiClose.addEventListener('click', () => {
    aiPopup.classList.add('hidden');
});

// Typewriter effect
function typeText(el, text, speed = 18) {
    el.classList.remove('done');
    el.textContent = '';
    clearTimeout(typingTimer);
    let i = 0;
    function tick() {
        if (i < text.length) {
            el.textContent += text[i++];
            typingTimer = setTimeout(tick, speed);
        } else {
            el.classList.add('done');
            aiStatus.textContent = 'Ready';
        }
    }
    tick();
}

// Smart AI briefing generator
function generateBriefing(cityLabel, cur, daily) {
    const temp = Math.round(cur.temperature_2m);
    const humid = cur.relative_humidity_2m;
    const wind = cur.wind_speed_10m;
    const cloud = cur.cloud_cover ?? 0;
    const uv = cur.uv_index ?? 0;
    const code = cur.weather_code;
    const desc = codeToDesc(code).replace(/[^\w\s]/gu, '').trim();

    // City context
    const [name] = cityLabel.split(',');

    // Feel phrase
    let feelPhrase = '';
    if (temp >= 35) feelPhrase = 'extremely hot and a heat risk day';
    else if (temp >= 28) feelPhrase = 'warm and sunny';
    else if (temp >= 20) feelPhrase = 'pleasantly mild';
    else if (temp >= 10) feelPhrase = 'cool and fresh';
    else if (temp >= 0) feelPhrase = 'cold — layer up!';
    else feelPhrase = 'freezing — dress warmly';

    // Sky phrase
    let skyPhrase = '';
    if ([0, 1].includes(code)) feelPhrase = 'bright and sunny — enjoy it!', skyPhrase = 'Clear skies dominate';
    else if ([2, 3].includes(code)) skyPhrase = 'Mixed cloud and patches of sky';
    else if ([45, 48].includes(code)) skyPhrase = 'Dense fog is reducing visibility';
    else if ([51, 53, 55, 56, 57].includes(code)) skyPhrase = 'Light drizzle is falling';
    else if ([61, 63, 65, 66, 67].includes(code)) skyPhrase = 'Steady rain is in progress';
    else if ([71, 73, 75, 77].includes(code)) skyPhrase = 'Snowfall is active';
    else if ([80, 81, 82].includes(code)) skyPhrase = 'Rain showers are moving through';
    else if ([95, 96, 99].includes(code)) skyPhrase = 'A thunderstorm is active — stay indoors';
    else skyPhrase = 'Partly cloudy conditions prevail';

    // UV advice
    let uvAdvice = '';
    if (uv >= 8) uvAdvice = 'UV is very high — sunscreen essential.';
    else if (uv >= 5) uvAdvice = 'UV is moderate. Wear sunscreen if outside.';
    else if (uv >= 2) uvAdvice = 'Low UV — sunscreen optional.';
    else uvAdvice = 'Minimal UV today.';

    // Wind advice
    let windAdvice = '';
    if (wind >= 60) windAdvice = 'Storm-force winds — avoid travel if possible.';
    else if (wind >= 30) windAdvice = 'Strong winds. Hold onto your hat!';
    else if (wind >= 15) windAdvice = 'A moderate breeze is blowing.';
    else windAdvice = 'Winds are calm.';

    // 7-day outlook
    const maxHi = Math.round(Math.max(...daily.temperature_2m_max));
    const maxLo = Math.round(Math.min(...daily.temperature_2m_min));

    const briefing =
        `📍 You searched for ${name}.

Right now it feels ${feelPhrase} at ${temp}°C. ${skyPhrase}. Humidity sits at ${humid}%, making it feel ${humid > 75 ? 'humid and sticky' : humid > 50 ? 'comfortable' : 'dry'}.

${windAdvice} ${uvAdvice}

📅 This week: highs up to ${maxHi}°C, lows down to ${maxLo}°C. Check the 7-day strip for day-by-day details.

🛰 Live satellite radar is active on the right — switch layers to see rain, wind or cloud cover in real time.`;

    return briefing.trim();
}

// Build info chips
function buildChips(cur, cityLabel) {
    const temp = Math.round(cur.temperature_2m);
    const code = cur.weather_code;
    aiChipsEl.innerHTML = '';

    const chips = [
        `🌡️ Feels ${temp >= 28 ? 'hot' : temp >= 18 ? 'warm' : temp >= 8 ? 'cool' : 'cold'}`,
        `💧 Humidity ${cur.relative_humidity_2m}%`,
        `💨 Wind ${cur.wind_speed_10m} km/h`,
        `☁️ Cloud ${cur.cloud_cover ?? '--'}%`,
        cur.uv_index >= 5 ? '☀️ High UV' : '🌤 Low UV',
        [95, 96, 99].includes(code) ? '⚠️ Storm Warning' : null,
        [71, 73, 75, 77, 85, 86].includes(code) ? '❄️ Snow Active' : null,
    ].filter(Boolean);

    chips.forEach(label => {
        const span = document.createElement('span');
        span.className = 'ai-chip';
        span.textContent = label;
        aiChipsEl.appendChild(span);
    });
}

// Called after weather data is ready
window.showAIBriefing = function (cityLabel, cur, daily) {
    const text = generateBriefing(cityLabel, cur, daily);
    buildChips(cur, cityLabel);
    aiStatus.textContent = 'Generating briefing...';
    aiTextEl.classList.remove('done');
    aiPopup.classList.remove('hidden');  // auto-open
    setTimeout(() => typeText(aiTextEl, text, 15), 200);
};

