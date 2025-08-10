const currentUserId = localStorage.getItem("id");

async function getVisitedCountries() {
  try {
    const res = await fetch(`/api/visited/${currentUserId}`);
    if (!res.ok) throw new Error("Failed to fetch visited countries");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function getWishCountries() {
  try {
    const res = await fetch(`/api/wish/${currentUserId}`);
    if (!res.ok) throw new Error("Failed to fetch wish countries");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function isVisited(cca2) {
  const visited = await getVisitedCountries();
  return visited.some(c => c.cca2 === cca2);
}

async function isWished(cca2) {
  const wish = await getWishCountries();
  return wish.some(c => c.cca2 === cca2);
}

async function loadVisitedCountries() {
  const visited = await getVisitedCountries();
  let html = "";

  if (visited.length === 0) {
    html = `<p class="text-center italic text-gray-500 w-full">No visited countries yet.</p>`;
  } else {
    visited.forEach(c => {
      html += `
        <div class="card w-40 bg-base-100 shadow">
          <figure><img class="w-full" src="${c.flagUrl}" alt="${c.name}" /></figure>
          <div class="card-body p-2">
            <h2 class="text-sm font-bold text-center">${c.name}</h2>
          </div>
        </div>
      `;
    });
  }

  document.getElementById("visitedCountryContainer").innerHTML = html;
}

async function loadWishCountries() {
  const wish = await getWishCountries();
  let html = "";

  if (wish.length === 0) {
    html = `<p class="text-center italic text-gray-500 w-full">Your wish list is empty.</p>`;
  } else {
    wish.forEach(c => {
      html += `
        <div class="card w-40 bg-base-100 shadow">
          <figure><img class="w-full" src="${c.flagUrl}" alt="${c.name}" /></figure>
          <div class="card-body p-2">
            <h2 class="text-sm font-bold text-center">${c.name}</h2>
          </div>
        </div>
      `;
    });
  }

  document.getElementById("wishCountryContainer").innerHTML = html;
}

async function visitCountry(btn) {
  const cca2 = btn.id;
  if (await isVisited(cca2)) {
    alert("Already Visited!");
    return;
  }

  try {
    const res = await fetch("https://restcountries.com/v3.1/alpha/" + cca2);
    if (!res.ok) throw new Error("Country fetch failed");
    const data = await res.json();
    const country = data[0];

    const addRes = await fetch(`/api/visited/${currentUserId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        flagUrl: country.flags.png,
        cca2,
        name: country.name.common,
      }),
    });

    if (!addRes.ok) {
      const errData = await addRes.json();
      alert(`Failed to add visited country: ${errData.error || addRes.status}`);
      return;
    }

    await loadVisitedCountries();
  } catch (err) {
    console.error(err);
    alert("Error adding visited country");
  }
}

async function wishCountry(btn) {
  const cca2 = btn.id;
  if (await isWished(cca2)) {
    alert("Already in Wish List!");
    return;
  }

  try {
    const res = await fetch("https://restcountries.com/v3.1/alpha/" + cca2);
    if (!res.ok) throw new Error("Country fetch failed");
    const data = await res.json();
    const country = data[0];

    const addRes = await fetch(`/api/wish/${currentUserId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        flagUrl: country.flags.png,
        cca2,
        name: country.name.common,
      }),
    });

    if (!addRes.ok) {
      const errData = await addRes.json();
      alert(`Failed to add wish country: ${errData.error || addRes.status}`);
      return;
    }

    await loadWishCountries();
  } catch (err) {
    console.error(err);
    alert("Error adding wish country");
  }
}

function loadCountries(countries) {
  const countryContainer = document.getElementById("countryContainer");
  let html = "";
  countries.forEach(country => {
    html += `
      <div class="card bg-base-100 shadow-md">
        <figure><img src="${country.flags.png}" alt="${country.name.common}" class="h-40 w-full object-cover" /></figure>
        <div class="card-body">
          <h2 class="card-title">${country.name.common}</h2>
          <p>Population: ${country.population.toLocaleString()}</p>
          <p>Region: ${country.region}</p>
          <p>Capital: ${country.capital ? country.capital[0] : "N/A"}</p>
          <div class="card-actions justify-end flex-wrap gap-2">
            <button onclick="visitCountry(this)" class="p-2 px-4 rounded-md bg-blue-700 text-white" id="${country.cca2}">Visit</button>
            <button onclick="wishCountry(this)" class="p-2 px-4 rounded-md bg-blue-700 text-white" id="${country.cca2}">Wish</button>
          </div>
        </div>
      </div>
    `;
  });
  countryContainer.innerHTML = html;
}

function loadCategories(data) {
  const regionSet = new Set();
  data.forEach(item => regionSet.add(item.region));
  const categories = [...regionSet];

  let categoryLi = "";
  categories.forEach(region => {
    if (region) {
      categoryLi += `<li><a class="cursor-pointer" id="${region}">${region}</a></li>`;
    }
  });

  document.getElementById("menuLg").innerHTML = categoryLi;
  document.getElementById("menuSm").innerHTML = categoryLi;

  document.querySelectorAll("#menuLg a, #menuSm a").forEach(item =>
    item.addEventListener('click', function (e) {
      const region = e.target.id;
      fetch(`https://restcountries.com/v3.1/region/${region}`)
        .then(res => res.json())
        .then(data => loadCountries(data));
    })
  );
}

// Initial load
fetch('https://restcountries.com/v3.1/region/Asia')
  .then(res => res.json())
  .then(data => loadCountries(data));

fetch('https://restcountries.com/v3.1/all?fields=region')
  .then(res => res.json())
  .then(data => loadCategories(data));

loadVisitedCountries();
loadWishCountries();
