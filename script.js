/*
 * script.js
 * Fokus: Modularitas, API Real-time, LocalStorage, Error Handling, Fallback Rawamangun, WIB.
 */

// --- KONSTANTA & INISIALISASI ---
const API_KEY = '4f9935d758ecdb2a89dc1d72ffd33f1a';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0/';
// Fallback Rawamangun, Jakarta (FR-1)
const DEFAULT_LAT = -6.2000;
const DEFAULT_LON = 106.9000;
const DEFAULT_CITY = 'Rawamangun';
const DEFAULT_COUNTRY = 'ID';

// Elemen DOM
const DOMElements = {
    statusMessage: document.getElementById('status-message'),
    currentWeather: document.getElementById('current-weather'),
    forecastGrid: document.getElementById('forecast-grid'),
    hourlyForecast: document.getElementById('hourly-forecast-scroll'),
    themeToggle: document.getElementById('theme-toggle'),
    unitToggle: document.getElementById('unit-toggle'),
    currentUnitDisplay: document.getElementById('current-unit'),
    searchForm: document.getElementById('search-form'),
    cityInput: document.getElementById('city-input'),
    autocompleteList: document.getElementById('autocomplete-list'),
    searchHistoryDiv: document.getElementById('search-history'),
    favoriteCitiesDiv: document.getElementById('favorite-cities'),
    additionalDetails: document.querySelector('.additional-details .detail-grid'),
};

// State Aplikasi (FR-4)
let appState = {
    unit: localStorage.getItem('unit') || 'metric', // 'metric' (°C) atau 'imperial' (°F)
    theme: localStorage.getItem('theme') || 'light', // 'light' atau 'dark'
    lastLocation: JSON.parse(localStorage.getItem('lastLocation')) || null, // Cache lokasi terakhir
    searchHistory: JSON.parse(localStorage.getItem('searchHistory')) || [],
    favoriteCities: JSON.parse(localStorage.getItem('favoriteCities')) || [],
};


// --- UTILITY FUNGSI ---

/**
 * Menampilkan pesan status (loading atau error).
 * @param {string} message Pesan yang akan ditampilkan.
 * @param {boolean} isError Apakah ini pesan error.
 * @param {boolean} show Apakah pesan harus ditampilkan.
 */
function displayStatus(message, isError = false, show = true) {
    const el = DOMElements.statusMessage;
    el.textContent = message;
    el.className = 'status-message'; // Reset kelas
    if (show) {
        el.style.display = 'block';
        el.classList.add(isError ? 'error' : 'loading');
    } else {
        el.style.display = 'none';
    }
}

/**
 * Mengambil data dari OpenWeatherMap API.
 * @param {string} endpoint Bagian URL API (cth: 'weather' atau 'forecast').
 * @param {object} params Parameter query.
 */
async function fetchWeatherData(endpoint, params = {}) {
    // Tambahkan key dan unit default
    const urlParams = new URLSearchParams({
        appid: API_KEY,
        units: appState.unit,
        lang: 'id', // Bahasa Indonesia
        ...params
    });

    const url = `${BASE_URL}${endpoint}?${urlParams.toString()}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) {
            // Tangani error HTTP (cth: 404 Not Found)
            if (response.status === 404) {
                 throw new Error('Kota tidak ditemukan. Mohon periksa nama kota.'); // FR-2 Error Handling
            }
            throw new Error(`Gagal mengambil data: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API Fetch Error:', error);
        // Tampilkan pesan error ke pengguna (FR-5)
        displayStatus(error.message || 'Terjadi kesalahan saat memuat data cuaca.', true);
        throw error;
    }
}

/**
 * Konversi waktu UTC ke WIB (GMT+7) dan format.
 * @param {number} timestamp Waktu dalam detik.
 * @param {number} timezoneOffset Offset zona waktu dari API.
 * @returns {string} Waktu lokal (WIB) yang diformat.
 */
function formatLocalTime(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    // Asumsi zona waktu Indonesia Barat (WIB) adalah GMT+7
    const wibOffset = 7 * 60; // WIB adalah GMT+7 (420 menit)
    
    // Sesuaikan dengan offset API (timezoneOffset)
    // Kemudian sesuaikan lagi ke WIB jika offset API bukan WIB.
    // OpenWeatherMap memberi timezone offset yang sudah benar untuk lokasi.
    // Jika data adalah 'dt' dari API, kita hanya perlu memformatnya.
    
    const options = {
        hour: '2-digit',
        minute: '2-digit',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta', // Menggunakan TZ WIB secara eksplisit
    };
    return date.toLocaleTimeString('id-ID', options);
}

/**
 * Mengubah satuan suhu (C/F)
 */
function convertTempUnit(temp) {
    // C ke F: (C * 9/5) + 32
    // F ke C: (F - 32) * 5/9
    if (appState.unit === 'metric') {
        // Data yang masuk adalah F, ubah ke C
        return ((temp - 32) * 5/9).toFixed(1);
    } else {
        // Data yang masuk adalah C, ubah ke F
        return (temp * 9/5 + 32).toFixed(1);
    }
}

// --- FUNGSI TAMPILAN (RENDER) ---

/**
 * Render Riwayat Pencarian dan Kota Favorit (FR-4)
 */
function renderHistoryAndFavorites() {
    // Render Riwayat
    DOMElements.searchHistoryDiv.innerHTML = appState.searchHistory.map(city => `
        <button class="history-item" data-city="${city.name}" aria-label="Cari cuaca untuk ${city.name}">
            ${city.name}, ${city.country}
        </button>
    `).join('');
    
    // Render Favorit
    DOMElements.favoriteCitiesDiv.innerHTML = `
        <span class="favorite-title">⭐ Favorit:</span>
        ${appState.favoriteCities.map(city => `
            <div class="favorite-item" data-city="${city.name}" aria-label="Lihat cuaca untuk ${city.name}">
                <span>${city.name}</span>
                <button class="remove-fav-btn" data-city="${city.name}" aria-label="Hapus ${city.name} dari favorit">x</button>
            </div>
        `).join('')}
        <button id="add-favorite-btn" class="setting-btn" aria-label="Tambahkan kota ini ke favorit" title="Tambah Favorit" style="display:none;">
            Tambah ⭐
        </button>
    `;
    
    // Pasang Event Listener untuk Riwayat & Favorit
    document.querySelectorAll('.history-item, .favorite-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cityName = e.currentTarget.getAttribute('data-city');
            if (cityName && !e.target.classList.contains('remove-fav-btn')) {
                searchCity(cityName);
            }
        });
    });

    document.querySelectorAll('.remove-fav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Stop event dari item favorit agar tidak memicu pencarian
            const cityName = e.currentTarget.getAttribute('data-city');
            removeFavorite(cityName);
        });
    });

    document.getElementById('add-favorite-btn')?.addEventListener('click', addFavorite);
}


/**
 * Render Cuaca Saat Ini (FR-1)
 * @param {object} data Data cuaca saat ini dari API.
 */
function renderCurrentWeather(data) {
    const tempUnit = appState.unit === 'metric' ? '°C' : '°F';
    const windUnit = appState.unit === 'metric' ? 'm/s' : 'mph';
    
    // Cache data terakhir (FR-4)
    localStorage.setItem('lastLocation', JSON.stringify({ lat: data.coord.lat, lon: data.coord.lon, name: data.name, country: data.sys.country, data }));
    
    const localTimeWIB = formatLocalTime(data.dt, data.timezone);

    DOMElements.currentWeather.innerHTML = `
        <h3>${data.name}, ${data.sys.country}</h3>
        <p class="timestamp">Waktu Lokal (WIB): ${localTimeWIB}</p>
        <div class="temp-main">${Math.round(data.main.temp)}${tempUnit}</div>
        <div class="weather-icon">
            <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png" alt="${data.weather[0].description}" aria-label="${data.weather[0].description}">
            <p class="weather-desc">${data.weather[0].description}</p>
        </div>
        
        <div class="weather-details">
            <div class="detail-item">
                <span class="label">Terasa Seperti</span>
                <strong>${Math.round(data.main.feels_like)}${tempUnit}</strong>
            </div>
            <div class="detail-item">
                <span class="label">Kelembaban</span>
                <strong>${data.main.humidity}%</strong>
            </div>
            <div class="detail-item">
                <span class="label">Kecepatan Angin</span>
                <strong>${data.wind.speed.toFixed(1)} ${windUnit}</strong>
            </div>
            <div class="detail-item">
                <span class="label">Tekanan</span>
                <strong>${data.main.pressure} hPa</strong>
            </div>
            <div class="detail-item">
                <span class="label">Matahari Terbit</span>
                <strong>${formatLocalTime(data.sys.sunrise, data.timezone).split(',')[0].trim()}</strong>
            </div>
             <div class="detail-item">
                <span class="label">Matahari Terbenam</span>
                <strong>${formatLocalTime(data.sys.sunset, data.timezone).split(',')[0].trim()}</strong>
            </div>
        </div>
    `;
    
    // Tampilkan tombol favorit jika kota belum difavoritkan
    const isFavorite = appState.favoriteCities.some(fav => fav.name === data.name && fav.country === data.sys.country);
    const favBtn = document.getElementById('add-favorite-btn');
    if (favBtn) {
        favBtn.style.display = isFavorite ? 'none' : 'inline-block';
        favBtn.dataset.city = data.name;
        favBtn.dataset.country = data.sys.country;
    }
}


/**
 * Render Ramalan 5 Hari (FR-3)
 * @param {object} data Data ramalan dari API.
 */
function renderForecast(data) {
    const tempUnit = appState.unit === 'metric' ? '°C' : '°F';
    const forecastDays = {}; // Untuk menyimpan data per hari

    // Proses data: ambil data di sekitar jam 12:00 WIB per hari
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        // Tanggal dalam format YYYY-MM-DD
        const dateKey = date.toISOString().split('T')[0];
        
        // Hanya ambil 5 hari ke depan (tidak termasuk hari ini)
        if (Object.keys(forecastDays).length < 5 && dateKey !== new Date().toISOString().split('T')[0]) {
             if (!forecastDays[dateKey]) {
                // Inisialisasi data harian
                forecastDays[dateKey] = {
                    date: date,
                    temps: [],
                    descriptions: [],
                    icons: [],
                };
            }
            // Kumpulkan suhu, deskripsi, dan ikon
            forecastDays[dateKey].temps.push(item.main.temp_max, item.main.temp_min);
            forecastDays[dateKey].descriptions.push(item.weather[0].description);
            forecastDays[dateKey].icons.push(item.weather[0].icon);
        }
    });
    
    const forecastHTML = Object.values(forecastDays).map(dayData => {
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        const dayName = dayData.date.toLocaleDateString('id-ID', options);
        
        // Cari min/max dari semua suhu yang terkumpul di hari itu
        const minTemp = Math.min(...dayData.temps);
        const maxTemp = Math.max(...dayData.temps);
        
        // Ambil deskripsi dan ikon yang paling sering muncul (sederhana: yang pertama)
        const mainDesc = dayData.descriptions[0];
        const mainIcon = dayData.icons[0];

        return `
            <div class="forecast-day" role="listitem">
                <h4>${dayName}</h4>
                <img src="https://openweathermap.org/img/wn/${mainIcon}@2x.png" alt="${mainDesc}">
                <p class="temp-range">${Math.round(maxTemp)}${tempUnit} / ${Math.round(minTemp)}${tempUnit}</p>
                <p class="description">${mainDesc}</p>
            </div>
        `;
    }).join('');

    DOMElements.forecastGrid.innerHTML = `<div class="forecast-list" role="list">${forecastHTML}</div>`;
}

/**
 * Render Ramalan Per Jam (Bonus)
 * @param {object} data Data ramalan dari API.
 */
function renderHourlyForecast(data) {
    const tempUnit = appState.unit === 'metric' ? '°C' : '°F';
    
    // Ambil 8 data jam pertama (24 jam)
    const hourlyHTML = data.list.slice(0, 8).map(item => {
        const date = new Date(item.dt * 1000);
        const hour = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        return `
            <div class="hourly-item" aria-live="polite">
                <p class="time">${hour}</p>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="${item.weather[0].description}">
                <p class="temp">${Math.round(item.main.temp)}${tempUnit}</p>
                <p class="description">${item.weather[0].main}</p>
            </div>
        `;
    }).join('');

    DOMElements.hourlyForecast.innerHTML = hourlyHTML;
}


// --- FUNGSI LOGIKA APLIKASI ---

/**
 * Mengambil dan menampilkan semua data cuaca berdasarkan koordinat.
 * @param {number} lat Latitude.
 * @param {number} lon Longitude.
 * @param {boolean} isInitialLoad Apakah ini pemuatan awal.
 */
async function fetchAndRenderWeather(lat, lon, isInitialLoad = false) {
    displayStatus('Memuat data cuaca, harap tunggu...'); // Loading State (FR-5)
    
    try {
        // Parallel API calls untuk performa
        const [currentData, forecastData] = await Promise.all([
            fetchWeatherData('weather', { lat, lon }),
            fetchWeatherData('forecast', { lat, lon })
        ]);
        
        // Hapus pesan status/loading
        displayStatus('', false, false);
        
        // Render data
        renderCurrentWeather(currentData);
        renderForecast(forecastData);
        renderHourlyForecast(forecastData); // Bonus
        
        // Simpan ke riwayat pencarian (hanya jika bukan Rawamangun default di awal)
        if (!isInitialLoad || (currentData.name !== DEFAULT_CITY && currentData.sys.country !== DEFAULT_COUNTRY)) {
            updateSearchHistory(currentData.name, currentData.sys.country);
        }
        renderHistoryAndFavorites();

    } catch (error) {
        // Jika ada error, coba muat dari cache (FR-4)
        if (appState.lastLocation && isInitialLoad) {
            displayStatus('Gagal terhubung. Menampilkan data terakhir yang tersimpan.', true);
            renderCurrentWeather(appState.lastLocation.data);
            // Catatan: Forecast tidak di-cache di implementasi ini untuk kesederhanaan.
        } else {
             displayStatus('Gagal memuat data. Periksa koneksi atau coba lagi.', true);
        }
    }
}

/**
 * Mencari kota berdasarkan nama (FR-2).
 * @param {string} cityName Nama kota.
 * @param {string} countryCode Kode negara (opsional).
 */
async function searchCity(cityName, countryCode = '') {
    displayStatus(`Mencari cuaca untuk ${cityName}...`);
    
    try {
        const query = countryCode ? `${cityName},${countryCode}` : cityName;
        // Gunakan Geocoding API untuk mendapatkan koordinat
        const geoResponse = await fetch(`${GEO_URL}direct?q=${query}&limit=1&appid=${API_KEY}`);
        const geoData = await geoResponse.json();

        if (geoData.length === 0) {
            throw new Error('Kota tidak ditemukan. Coba nama kota yang berbeda.'); // FR-2 Error Handling
        }
        
        const { lat, lon } = geoData[0];
        DOMElements.cityInput.value = ''; // Kosongkan input
        DOMElements.autocompleteList.style.display = 'none'; // Sembunyikan autocomplete

        await fetchAndRenderWeather(lat, lon);
        
    } catch (error) {
        // Tampilkan error ke pengguna
        displayStatus(error.message || 'Pencarian kota gagal.', true);
    }
}


/**
 * Mengupdate Riwayat Pencarian (FR-4)
 * @param {string} name Nama kota.
 * @param {string} country Kode negara.
 */
function updateSearchHistory(name, country) {
    const newCity = { name, country };
    
    // Hapus duplikat
    appState.searchHistory = appState.searchHistory.filter(city => 
        city.name !== name || city.country !== country
    );
    
    // Tambahkan di awal
    appState.searchHistory.unshift(newCity);
    
    // Batasi 5 riwayat terakhir
    appState.searchHistory = appState.searchHistory.slice(0, 5);
    
    localStorage.setItem('searchHistory', JSON.stringify(appState.searchHistory));
}


/**
 * Tambah Kota Favorit (FR-4)
 */
function addFavorite() {
    const { name, sys } = JSON.parse(localStorage.getItem('lastLocation')).data;
    const newFav = { name, country: sys.country };

    // Cegah duplikat
    if (!appState.favoriteCities.some(fav => fav.name === name && fav.country === sys.country)) {
        appState.favoriteCities.push(newFav);
        localStorage.setItem('favoriteCities', JSON.stringify(appState.favoriteCities));
        renderHistoryAndFavorites();
        document.getElementById('add-favorite-btn').style.display = 'none';
        displayStatus(`${name} telah ditambahkan ke favorit.`, false);
    }
}

/**
 * Hapus Kota Favorit (FR-4)
 */
function removeFavorite(name) {
    appState.favoriteCities = appState.favoriteCities.filter(fav => fav.name !== name);
    localStorage.setItem('favoriteCities', JSON.stringify(appState.favoriteCities));
    renderHistoryAndFavorites();
    displayStatus(`${name} telah dihapus dari favorit.`, false);
}


// --- FUNGSI GEOLOKASI & INISIALISASI ---

/**
 * Dapatkan lokasi pengguna saat ini (FR-1).
 */
function getCurrentLocation() {
    return new Promise((resolve) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    resolve({ lat: latitude, lon: longitude, success: true });
                },
                (error) => {
                    console.warn('Geolocation failed:', error);
                    // Fallback jika Geolocation gagal (FR-1)
                    resolve({ lat: DEFAULT_LAT, lon: DEFAULT_LON, success: false });
                },
                { timeout: 10000, enableHighAccuracy: true }
            );
        } else {
            console.warn('Geolocation not supported.');
            // Fallback jika browser tidak support (FR-1)
            resolve({ lat: DEFAULT_LAT, lon: DEFAULT_LON, success: false });
        }
    });
}

/**
 * Terapkan preferensi tema dan satuan dari localStorage (FR-4).
 */
function applyPreferences() {
    // Terapkan Tema
    document.body.classList.toggle('dark-mode', appState.theme === 'dark');
    DOMElements.themeToggle.querySelector('span').textContent = appState.theme === 'dark' ? '☀️' : '🌙';

    // Terapkan Satuan
    DOMElements.currentUnitDisplay.textContent = appState.unit === 'metric' ? '°C' : '°F';
}

/**
 * Fungsi inisialisasi utama.
 */
async function initialize() {
    applyPreferences();
    renderHistoryAndFavorites();

    let lat, lon;
    let isInitialLoad = true;

    if (appState.lastLocation) {
        // Gunakan cache lokasi terakhir jika ada (FR-4)
        lat = appState.lastLocation.lat;
        lon = appState.lastLocation.lon;
    } else {
        // Ambil lokasi pengguna/fallback Rawamangun
        const location = await getCurrentLocation();
        lat = location.lat;
        lon = location.lon;
        isInitialLoad = location.success; // Jika success, berarti bukan Rawamangun
        
        // Jika gagal Geolocation, beri tahu pengguna menggunakan Rawamangun
        if (!location.success) {
             displayStatus(`Gagal mendapatkan lokasi. Menampilkan cuaca default: ${DEFAULT_CITY}.`, true, true);
             // Sembunyikan error setelah 3 detik
             setTimeout(() => displayStatus('', false, false), 3000);
        }
    }

    // Ambil dan render cuaca untuk lokasi awal/cached
    await fetchAndRenderWeather(lat, lon, isInitialLoad);
}


// --- EVENT LISTENERS ---

// Toggle Tema (FR-5)
DOMElements.themeToggle.addEventListener('click', () => {
    appState.theme = appState.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', appState.theme);
    applyPreferences();
});

// Toggle Satuan (FR-5)
DOMElements.unitToggle.addEventListener('click', async () => {
    appState.unit = appState.unit === 'metric' ? 'imperial' : 'metric';
    localStorage.setItem('unit', appState.unit);
    applyPreferences();

    // Muat ulang data cuaca untuk satuan baru (FR-4)
    if (appState.lastLocation) {
        await fetchAndRenderWeather(appState.lastLocation.lat, appState.lastLocation.lon);
    }
});

// Submit Form Pencarian (FR-2)
DOMElements.searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const cityName = DOMElements.cityInput.value.trim();
    if (cityName) {
        searchCity(cityName);
    }
});

// Autocomplete (FR-2)
DOMElements.cityInput.addEventListener('input', async (e) => {
    const query = e.target.value.trim();
    if (query.length < 3) {
        DOMElements.autocompleteList.style.display = 'none';
        return;
    }

    try {
        const geoResponse = await fetch(`${GEO_URL}direct?q=${query}&limit=5&appid=${API_KEY}`);
        const geoData = await geoResponse.json();

        if (geoData.length > 0) {
            DOMElements.autocompleteList.innerHTML = geoData.map((city, index) => `
                <li role="option" data-city="${city.name}" data-country="${city.country}" data-lat="${city.lat}" data-lon="${city.lon}" id="autocomplete-item-${index}" tabindex="0">
                    ${city.name}, ${city.state ? city.state + ', ' : ''}${city.country}
                </li>
            `).join('');
            DOMElements.autocompleteList.style.display = 'block';
        } else {
            DOMElements.autocompleteList.innerHTML = '';
            DOMElements.autocompleteList.style.display = 'none';
        }

    } catch (error) {
        console.error('Autocomplete failed:', error);
        DOMElements.autocompleteList.style.display = 'none';
    }
});

// Pilih dari Autocomplete
DOMElements.autocompleteList.addEventListener('click', (e) => {
    if (e.target.tagName === 'LI') {
        const cityName = e.target.getAttribute('data-city');
        const countryCode = e.target.getAttribute('data-country');
        searchCity(cityName, countryCode);
    }
});

// Tutup autocomplete saat klik di luar
document.addEventListener('click', (e) => {
    if (!DOMElements.searchSection?.contains(e.target)) {
         DOMElements.autocompleteList.style.display = 'none';
    }
});


// Inisialisasi Aplikasi
document.addEventListener('DOMContentLoaded', initialize);