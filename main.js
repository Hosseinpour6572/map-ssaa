/*************************
 * MAP INIT
 *************************/
 let searchMarker = null;

 const map = L.map("map").setView([32, 53], 5);
 function showSearchMarker(lat, lon) {
  // اگر مارکر قبلی هست حذفش کن
  if (searchMarker) {
    map.removeLayer(searchMarker);
  }

  searchMarker = L.marker([lat, lon], {
    title: "موقعیت جستجو شده"
  }).addTo(map);

  searchMarker.bindPopup(
    `Lat: ${lat.toFixed(6)}<br>Lon: ${lon.toFixed(6)}`
  ).openPopup();
}
//
// ===== Coordinate Bar =====
const coordBar = document.createElement("div");
coordBar.className = "coord-bar";
coordBar.innerHTML = `
  <div id="latlon-coord">Lat: -, Lon: -</div> 
  <div id="utm-coord">UTM: -</div>
  <div id="zoom-coord">ZOOM: -</div>
`;
document.body.appendChild(coordBar);

const latlonDiv = document.getElementById("latlon-coord");
const utmDiv = document.getElementById("utm-coord");
const zoomDiv =  document.getElementById("zoom-coord");
function getUtmZone(lon) {
  // فرمول استاندارد UTM
  return Math.floor((lon + 180) / 6) + 1;
}

 // Google Tiles (DEV فقط)
 // ===== Base Layers =====

// OSM
const osmLayer = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    maxZoom: 19,
    attribution: "© OpenStreetMap"
  }
);

// Google Satellite (DEV فقط)
const googleSatellite = L.tileLayer(
  "https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
  {
    subdomains: ["mt0", "mt1", "mt2", "mt3"],
    maxZoom: 20
  }
);

// لایه پیش‌فرض
osmLayer.addTo(map);

 
 /*************************
  * DRAW LAYER
  *************************/
 const drawnItems = new L.FeatureGroup();
 map.addLayer(drawnItems);
 
 const drawControl = new L.Control.Draw({
   position: "topright",
   edit: {
     featureGroup: drawnItems
   },
   draw: {
     circle: false
   }
 });
 
 map.on(L.Draw.Event.CREATED, function (e) {
   drawnItems.addLayer(e.layer);
 });
 
 /*************************
  * IMPORT / EXPORT
  *************************/
 function exportGeoJson() {
   if (drawnItems.getLayers().length === 0) {
     alert("هیچ هندسه‌ای وجود ندارد");
     return;
   }
 
   const data = drawnItems.toGeoJSON();
   const blob = new Blob([JSON.stringify(data, null, 2)], {
     type: "application/json"
   });
 
   const a = document.createElement("a");
   a.href = URL.createObjectURL(blob);
   a.download = "ssaa-geoviewer.geojson";
   a.click();
 }
 
 function importGeoJson(file) {
   if (!file) return;
 
   const reader = new FileReader();
   reader.onload = () => {
     try {
       const geojson = JSON.parse(reader.result);
       const layer = L.geoJSON(geojson);
       layer.eachLayer(l => drawnItems.addLayer(l));
       map.fitBounds(layer.getBounds());
     } catch {
       alert("فایل GeoJSON معتبر نیست");
     }
   };
   reader.readAsText(file);
 }
 const brandBar = document.createElement("div");
brandBar.className = "brand-bar";
brandBar.innerHTML = `designed by <b>hosseinpour@hpc</b>`;
document.body.appendChild(brandBar);

 /*************************
  * SEARCH PANEL (DOM)
  *************************/
 const searchPanel = document.createElement("div");
 searchPanel.className = "search-panel";
 searchPanel.innerHTML = `
  <h4>جستجو</h4>

  <div class="search-tabs">
    <button id="tab-text" class="active">نام مکان</button>
    <button id="tab-latlon">Lat / Lon</button>
    <button id="tab-utm">UTM</button>
  </div>

  <!-- Text Search -->
  <div id="text-box">
    <input id="search-text" placeholder="مثلاً: تهران، بیمارستان، فرودگاه..." />
    <div class="search-results" id="search-results"></div>
  </div>

  <!-- Lat/Lon -->
  <div id="latlon-box" style="display:none">
    <input id="lat" placeholder="Latitude" />
    <input id="lon" placeholder="Longitude" />
  </div>

  <!-- UTM -->
  <div id="utm-box" style="display:none">
    <input id="easting" placeholder="Easting" />
    <input id="northing" placeholder="Northing" />
    <input id="zone" placeholder="Zone (38-41)" />
  </div>

  <button class="go-btn">برو</button>
`;
document.body.appendChild(searchPanel);

const importDialog = document.createElement("div");
importDialog.className = "import-dialog";
importDialog.style.display = "none";

importDialog.innerHTML = `
  <h4>Import File</h4>

  <div class="import-section">
    <label>
      <input type="radio" name="coordType" value="latlon" checked>
      Lat / Lon
    </label>
    <label>
      <input type="radio" name="coordType" value="utm">
      UTM
    </label>
  </div>

  <div id="utm-options" style="display:none">
    <input id="utm-zone" placeholder="UTM Zone (مثلاً 39)" />
  </div>

  <hr>

  <input
    type="file"
    id="import-file"
    accept=".geojson,.json,.kml,.zip,.dxf,.dwg,.dgn"
  />

  <div class="import-actions">
    <button id="import-confirm" class="io-btn">آپلود</button>
    <button id="import-cancel" class="io-btn cancel">لغو</button>
  </div>
`;

document.body.appendChild(importDialog);

const exportDialog = document.createElement("div");
exportDialog.className = "export-dialog";
exportDialog.style.display = "none";

exportDialog.innerHTML = `
  <h4>Export</h4>

  <label>فرمت خروجی</label>
  <select id="export-format">
    <option value="geojson">GeoJSON</option>
    <option value="kml">KML</option>
    <option value="dxf">DXF</option>
    <option value="dwg">DWG</option>
    <option value="dgn">DGN</option>
    <option value="zip">ZIP</option>
  </select>

  <div class="export-actions">
    <button id="export-confirm" class="io-btn">دانلود</button>
    <button id="export-cancel" class="io-btn cancel">لغو</button>
  </div>
`;

document.body.appendChild(exportDialog);

importDialog.querySelectorAll("input[name='coordType']").forEach(r => {
  r.onchange = () => {
    importDialog.querySelector("#utm-options").style.display =
      r.value === "utm" ? "block" : "none";
  };
});

async function convertToGeoJson(file, outputFormat,utmZone) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("outputformat", outputFormat);
  if (!isNaN(utmZone)){
  formData.append("zone", utmZone);
  }
  

  const res = await fetch("/api/convert", {
    method: "POST",
    body: formData
  });

  if (!res.ok) {
    throw new Error("خطا در سرویس کانورت");
  }

  const data = await res.json();

  if (!data.IsSucccessful || !data.result) {
    throw new Error(data.message || "Conversion failed");
  }

  // ✅ فقط GeoJSON خالص
  return data.result;
}



 /*************************
  * SEARCH LOGIC
  *************************/
 const tabLatLon = searchPanel.querySelector("#tab-latlon");
 const tabUtm = searchPanel.querySelector("#tab-utm");
 const tabText = searchPanel.querySelector("#tab-text");

 const latlonBox = searchPanel.querySelector("#latlon-box");
 const utmBox = searchPanel.querySelector("#utm-box");
 const textBox = searchPanel.querySelector("#text-box");

 tabLatLon.onclick = () => {
   tabLatLon.classList.add("active");
   tabUtm.classList.remove("active");
   tabText.classList.remove("active");
   latlonBox.style.display = "block";
   utmBox.style.display = "none";
   textBox.style.display = "none";

 };
 
 tabUtm.onclick = () => {
   tabUtm.classList.add("active");
   tabLatLon.classList.remove("active");
   tabText.classList.remove("active");
   latlonBox.style.display = "none";
   utmBox.style.display = "block";
   textBox.style.display = "none";

 }; 
 tabText.onclick = () => {
  tabText.classList.add("active");
  tabLatLon.classList.remove("active");
  tabUtm.classList.remove("active");
  latlonBox.style.display = "none";
  utmBox.style.display = "none";
  textBox.style.display = "block";

};
 
 searchPanel.querySelector(".go-btn").onclick = () => {

  if (textBox.style.display !== "none") {
    return;
  }
  if (latlonBox.style.display !== "none") {
    const lat = parseFloat(searchPanel.querySelector("#lat").value);
    const lon = parseFloat(searchPanel.querySelector("#lon").value);


    if (!isNaN(lat) && !isNaN(lon)) {
      map.setView([lat, lon], 16);
      showSearchMarker(lat, lon); // 📌
    } else {
      alert("Lat/Lon صحیح وارد کن");
    }
  } else {
    const e = parseFloat(searchPanel.querySelector("#easting").value);
    const n = parseFloat(searchPanel.querySelector("#northing").value);
    const z = parseInt(searchPanel.querySelector("#zone").value, 10);

    if (!isNaN(e) && !isNaN(n) && z >= 38 && z <= 41) {
      const [lon, lat] = proj4(
        `+proj=utm +zone=${z} +datum=WGS84 +units=m +no_defs`,
        "+proj=longlat +datum=WGS84 +no_defs",
        [e, n]
      );

      map.setView([lat, lon], 16);
      showSearchMarker(lat, lon); // 📌
    } else {
      alert("UTM صحیح وارد کن (Zone 38-41)");
    }
  }
};


map.on("zoomend", () => {
  const zoom = map.getZoom();
  zoomDiv.innerText =  `ZOOM: ${zoom}`;
});
map.on("mousemove", function (e) {
  const lat = e.latlng.lat;
  const lon = e.latlng.lng;
  
  // Lat/Lon
  latlonDiv.innerText =
    `Lat: ${lat.toFixed(6)}   Lon: ${lon.toFixed(6)}`;

  // UTM
  const zone = getUtmZone(lon);


  // فقط zoneهای ایران رو نشون بده
  if (zone >= 38 && zone <= 41) {
    const [easting, northing] = proj4(
      "+proj=longlat +datum=WGS84 +no_defs",
      `+proj=utm +zone=${zone} +datum=WGS84 +units=m +no_defs`,
      [lon, lat]
    );

    utmDiv.innerText =
      `UTM: Z${zone}  ${easting.toFixed(0)}  ${northing.toFixed(0)}`;
  } else {
    utmDiv.innerText = "UTM: خارج از محدوده ایران";
  }
});
async function searchByName(q) {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
  return res.json();
}

async function sear(text) {
  const res = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      searchText: text,
      pageNumber: 1,
      pageSize: 10
    })
  });

  return res.json();
}

 /*************************
  * LEAFLET CONTROLS
  *************************/
 const ioControl = L.control({ position: "topright" });
 ioControl.onAdd = function () {
   const div = L.DomUtil.create("div", "leaflet-bar");
   L.DomEvent.disableClickPropagation(div);
 
   const exportBtn = L.DomUtil.create("a", "io-btn", div);
   exportBtn.href = "#";
   exportBtn.title = "Export GeoJSON";
   exportBtn.innerHTML = "⭳";
   exportBtn.onclick = e => {
    L.DomEvent.stop(e);
    exportDialog.style.display = "block";
  };
  
 
   const importBtn = L.DomUtil.create("a", "io-btn", div);
   importBtn.href = "#";
   importBtn.title = "Import GeoJSON";
   importBtn.innerHTML = "⭱";
 
   const fileInput = document.createElement("input");
   fileInput.type = "file";
   fileInput.accept = ".geojson,.json";
   fileInput.style.display = "none";
   document.body.appendChild(fileInput);
 
   importBtn.onclick = e => {
    L.DomEvent.stop(e);
    importDialog.style.display = "block";
  };
  
 
   fileInput.onchange = () => {
     importGeoJson(fileInput.files[0]);
     fileInput.value = "";
   };
 
   return div;
 };
 
 const searchControl = L.control({ position: "topright" });
 searchControl.onAdd = function () {
   const div = L.DomUtil.create("div", "leaflet-bar");
   const btn = L.DomUtil.create("a", "io-btn", div);
   btn.href = "#";
   btn.title = "جستجوی مختصات";
   btn.innerHTML = "🔍";
   btn.onclick = e => {
     L.DomEvent.stop(e);
     searchPanel.classList.toggle("active");
   };
   return div;
 };
 
 /*************************
  * ADD CONTROLS SAFELY
  *************************/
  const baseLayers = {
    "OpenStreetMap": osmLayer,
    "Google Satellite": googleSatellite
  };
  
  const layerControl = L.control.layers(baseLayers, null, {
    position: "topright",
    collapsed: true
  });
  let searchLayer;

  map.whenReady(() => {

    // 🎨 Draw
    map.addControl(drawControl);
  
    // ⬆⬇ Import / Export
    ioControl.addTo(map);
  
    // 🔍 Search toggle
    searchControl.addTo(map);
  
    // 🗺️ Base layers
    layerControl.addTo(map);
  
    // 🔎 Search result layer
    searchLayer = L.geoJSON(null, {
      pointToLayer: (feature, latlng) => L.marker(latlng),
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        layer.bindPopup(`
          <b>${p.name || "-"}</b><br>
          Layer: ${p._layer || "-"}<br>
          Population: ${(p.population ?? 0).toLocaleString()}
        `);
      }
    }).addTo(map);
  
  });
  
 

 const resultsDiv = searchPanel.querySelector("#search-results");
//  let searchLayer = L.geoJSON(null, {
//   pointToLayer: (feature, latlng) => L.marker(latlng),
//   onEachFeature: (feature, layer) => {
//     const p = feature.properties || {};
//     layer.bindPopup(`
//       <b>${p.name || "-"}</b><br>
//       Layer: ${p._layer || "-"}<br>
//       Population: ${(p.population ?? 0).toLocaleString()}
//     `);
//   }
// }).addTo(map);


searchPanel.querySelector("#search-text").onkeyup = async function (e) {
  const text = e.target.value.trim();
  if (text.length < 3) {
    resultsDiv.innerHTML = "";
    return;
  }

  const data = await searchByName(text);
  resultsDiv.innerHTML = "";

  (data.features || []).forEach(feature => {
    const div = document.createElement("div");
    div.className = "search-item";
    div.innerText = feature.properties?.name || "بدون نام";

    div.onclick = () => {
      // پاک کردن قبلی
      searchLayer.clearLayers();

      // اضافه کردن فیچر
      searchLayer.addData(feature);

      // زوم درست (Point / غیر Point)
      if (feature.geometry.type === "Point") {
        const [lon, lat] = feature.geometry.coordinates;
        map.setView([lat, lon], 15);
      } else {
        map.fitBounds(searchLayer.getBounds(), { padding: [20, 20] });
      }

      // ✅ حتما بعد از render پاپ‌آپ رو باز کن
      setTimeout(() => {
        searchLayer.eachLayer(l => l.openPopup());
      }, 0);

      resultsDiv.innerHTML = "";
    };

    resultsDiv.appendChild(div);
  });
};

importDialog.querySelector("#import-confirm").onclick = async () => {
  const coordType = importDialog.querySelector(
    "input[name='coordType']:checked"
  ).value;

  const file = importDialog.querySelector("#import-file").files[0];
  if (!file) {
    alert("فایلی انتخاب نشده");
    return;
  }

  let utmZone = null;
  if (coordType === "utm") {
    utmZone = parseInt(
      importDialog.querySelector("#utm-zone").value,
      10
    );
  //  if (isNaN(utmZone)) {
    //  alert("Zone معتبر نیست");
      //return;
   // }
  }

  importDialog.style.display = "none";

  const ext = file.name.split(".").pop().toLowerCase();

  try {
    // GeoJSON مستقیم
    if (ext === "geojson" || ext === "json") {
      importGeoJson(file);
      return;
    }

    // سایر فرمت‌ها → سرویس کانورت
    const geojson = await convertToGeoJson(
      file,
      ".geojson",
      utmZone
    );

    const blob = new Blob(
      [JSON.stringify(geojson)],
      { type: "application/json" }
    );

    const geoFile = new File(
      [blob],
      "converted.geojson",
      { type: "application/json" }
    );

    importGeoJson(geoFile);

  } catch (err) {
    alert(err.message || "خطا در تبدیل فایل");
  }
};
importDialog.querySelector("#import-cancel").onclick = () => {
  importDialog.style.display = "none";
};
async function convertGeoJsonToFile(geojson, outputFormat) {
  // GeoJSON → File
  const blob = new Blob(
    [JSON.stringify(geojson)],
    { type: "application/json" }
  );

  const file = new File(
    [blob],
    "export.geojson",
    { type: "application/json" }
  );

  const formData = new FormData();
  formData.append("file", file);
  formData.append("outputformat", outputFormat); // ".dxf"

  const res = await fetch("/api/convertertofile", {
    method: "POST",
    body: formData
  });

  if (!res.ok) {
    throw new Error("خطا در سرویس اکسپورت");
  }

  return res.blob(); // فایل نهایی (dxf, dwg, ...)
}


exportDialog.querySelector("#export-confirm").onclick = async () => {
  const format =
    exportDialog.querySelector("#export-format").value;

  exportDialog.style.display = "none";

  if (drawnItems.getLayers().length === 0) {
    alert("هیچ هندسه‌ای وجود ندارد");
    return;
  }

  const geojson = drawnItems.toGeoJSON();

  try {
    // GeoJSON مستقیم
    if (format === "geojson") {
      const blob = new Blob(
        [JSON.stringify(geojson, null, 2)],
        { type: "application/json" }
      );
      downloadBlob(blob, "export.geojson");
      return;
    }

    // سایر فرمت‌ها → سرویس کانورت
    // const blob = await convertFromGeoJson(
    //   geojsonblob=new Blob([JSON.stringify(geojson)]), 

    //   format
    // );
    const blob = await convertGeoJsonToFile(
      geojson,
      `.${format}`   // مثال: ".dxf"
    );
    

    downloadBlob(blob, `export.${format}`);

  } catch (err) {
    alert(err.message || "خطا در خروجی گرفتن");
  }
};
exportDialog.querySelector("#export-cancel").onclick = () => {
  exportDialog.style.display = "none";
};
function downloadBlob(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
