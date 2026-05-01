const isFileProtocol = window.location.protocol === 'file:';
const apiUrl = isFileProtocol ? 'http://localhost:3000/api/lands' : '/api/lands';
const listingsGrid = document.getElementById('listingsGrid');
const listingCount = document.getElementById('listingCount');
const statusTag = document.getElementById('statusTag');
const pageNotice = document.getElementById('pageNotice');
const refreshButton = document.getElementById('refreshButton');

function formatCurrencyJMD(value) {
  if (value === null || value === undefined) return 'N/A';
  return new Intl.NumberFormat('en-JM', {
    style: 'currency',
    currency: 'JMD',
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function createCard(listing) {
  const aiNote = listing.status || 'No AI Note available';
  return `
    <article class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-600">${listing.parish || 'Unknown Parish'}</p>
          <h3 class="mt-3 text-xl font-semibold text-slate-900">${listing.title || 'Untitled Property'}</h3>
        </div>
        <div class="rounded-2xl bg-slate-100 px-4 py-2 text-right text-sm font-semibold text-slate-700">
          ${formatCurrencyJMD(listing.price)}
        </div>
      </div>
      <p class="mt-4 text-sm text-slate-600"><span class="font-medium">Location:</span> ${listing.location || 'Unknown'}</p>
      <div class="mt-5 rounded-3xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
        <p class="font-semibold text-slate-900">AI Note</p>
        <p class="mt-2">${aiNote}</p>
      </div>
      <div class="mt-5 flex items-center justify-between text-sm text-slate-500">
        <span class="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">Agent ID: ${listing.agent_id ?? 'N/A'}</span>
        <span>${new Date(listing.created_at || Date.now()).toLocaleDateString()}</span>
      </div>
    </article>
  `;
}

async function loadListings() {
  if (isFileProtocol) {
    pageNotice.classList.remove('hidden');
    pageNotice.innerHTML = `
      <div class="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
        <p class="font-semibold">Dashboard requires the backend server.</p>
        <p class="mt-2 text-sm">Open this dashboard at <span class="font-medium">http://localhost:3000</span> instead of loading the file directly.</p>
      </div>
    `;
    statusTag.textContent = 'Open via localhost:3000';
    listingsGrid.innerHTML = `
      <div class="col-span-full rounded-3xl border border-slate-300 bg-white p-10 text-center text-slate-600">
        <p class="font-semibold">Please launch the dashboard through the backend server.</p>
        <p class="mt-2 text-sm">Start the app with <code class="rounded bg-slate-100 px-2 py-1">npm start</code> and visit <strong>http://localhost:3000</strong>.</p>
      </div>
    `;
    refreshButton.disabled = true;
    refreshButton.classList.add('cursor-not-allowed', 'bg-slate-400');
    return;
  }

  statusTag.textContent = 'Loading listings...';
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }
    const listings = await response.json();
    listingsGrid.innerHTML = listings.length
      ? listings.map(createCard).join('')
      : '<p class="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No listings found yet.</p>';
    listingCount.textContent = listings.length;
    statusTag.textContent = 'Listings loaded';
  } catch (error) {
    listingsGrid.innerHTML = `
      <div class="col-span-full rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
        <p class="font-semibold">Unable to load listings</p>
        <p class="mt-2 text-sm">${error.message}</p>
      </div>
    `;
    listingCount.textContent = '0';
    statusTag.textContent = 'Load failed';
  }
}

refreshButton.addEventListener('click', loadListings);
loadListings();
