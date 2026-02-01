(function () {
  'use strict';

  var smoothChart, rawChart, effectiveChart;
  var ethBar, arbBar, optBar, polyBar, tvlBar;

  var MAX_POINTS = 25;
  var COLORS = {
    ethereum: '#3b82f6',
    arbitrum: '#22d3ee',
    optimism: '#eab308',
    polygon: '#ec4899'
  };
  var GRID = 'rgba(255,255,255,0.08)';
  var TICKS = '#cbd5e1';

  var chainKeys = ['ethereum', 'arbitrum', 'optimism', 'polygon'];
  var chains = {};
  var timeLabels = [];

  function initChains() {
    var k, c;
    for (k = 0; k < chainKeys.length; k++) {
      c = chainKeys[k];
      chains[c] = {
        smoothed: [],
        raw: [],
        effective: [],
        noise: 0,
        instability: 0,
        liquidity: 0,
        assets: [0, 0, 0, 0],
        tvl: 0
      };
    }
  }

  var BASE_OPTIONS = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: TICKS } } },
    scales: {
      x: { grid: { color: GRID }, ticks: { color: TICKS } },
      y: { grid: { color: GRID }, ticks: { color: TICKS } }
    }
  };

  function num(v) {
    var n = Number(v);
    return typeof n === 'number' && !isNaN(n) ? n : 0;
  }

  function makeDataset(label, color) {
    return {
      label: label,
      data: [],
      borderColor: color,
      borderWidth: 2,
      tension: 0.3,
      pointRadius: 0
    };
  }

  function createMetricChart(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    return new Chart(el, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          makeDataset('Ethereum', COLORS.ethereum),
          makeDataset('Arbitrum', COLORS.arbitrum),
          makeDataset('Optimism', COLORS.optimism),
          makeDataset('Polygon', COLORS.polygon)
        ]
      },
      options: BASE_OPTIONS
    });
  }

  var assetLabels = ['USDC', 'USDT', 'USDE', 'CeUSD'];

  function createAssetChart(id, label, color) {
    var el = document.getElementById(id);
    if (!el) return null;
    return new Chart(el, {
      type: 'bar',
      data: {
        labels: assetLabels,
        datasets: [{
          label: label,
          data: [0, 0, 0, 0],
          backgroundColor: color
        }]
      },
      options: BASE_OPTIONS
    });
  }

  function createTVLChart() {
    var el = document.getElementById('tvlapy');
    if (!el) return null;
    return new Chart(el, {
      type: 'bar',
      data: {
        labels: ['Ethereum', 'Arbitrum', 'Optimism', 'Polygon'],
        datasets: [{
          label: 'TVL ($M)',
          data: [0, 0, 0, 0],
          backgroundColor: [COLORS.ethereum, COLORS.arbitrum, COLORS.optimism, COLORS.polygon]
        }]
      },
      options: BASE_OPTIONS
    });
  }

  function ensureAssetsFour(arr) {
    if (!Array.isArray(arr)) return [0, 0, 0, 0];
    var out = [0, 0, 0, 0];
    for (var i = 0; i < 4 && i < arr.length; i++) out[i] = num(arr[i]);
    return out;
  }

   function pushData(data) {
  var label = new Date().toLocaleTimeString();
  timeLabels.push(label);
  if (timeLabels.length > MAX_POINTS) timeLabels.shift();

  var map = {
    ethereum: "aave-v3-ethereum",
    arbitrum: "aave-v3-arbitrum",
    optimism: "aave-v3-optimism",
    polygon: "aave-v3-polygon"
  };

  chainKeys.forEach(function(key) {
    var chainObj = data[map[key]];
    var c = chains[key];

    if (!chainObj) return;

    var assets = Object.values(chainObj);

    var smooth = 0, raw = 0, effective = 0;
    var noise = 0, instability = 0, liquidity = 0;

    var assetAPYs = [];

    assets.forEach(function(a) {
      var m = a.metrics;

      smooth += m.smoothedAPY;
      raw += m.rawAPY;
      effective += m.effectiveAPY;

      noise += m.risk.noiseVariance;
      instability += m.risk.instabilityVariance;
      liquidity += m.risk.liquidityStress;

      assetAPYs.push(m.smoothedAPY);
    });

    var n = assets.length || 1;

    c.smoothed.push(smooth / n);
    c.raw.push(raw / n);
    c.effective.push(effective / n);

    c.noise = noise / n;
    c.instability = instability / n;
    c.liquidity = liquidity / n;

    c.assets = ensureAssetsFour(assetAPYs);

    c.tvl = 0; // API has no TVL field currently

    while (c.smoothed.length > MAX_POINTS) {
      c.smoothed.shift();
      c.raw.shift();
      c.effective.shift();
    }
  });
}



  function updateLineCharts() {
    var labels = timeLabels.slice();
    if (smoothChart) {
      smoothChart.data.labels = labels;
      smoothChart.data.datasets[0].data = chains.ethereum.smoothed.slice();
      smoothChart.data.datasets[1].data = chains.arbitrum.smoothed.slice();
      smoothChart.data.datasets[2].data = chains.optimism.smoothed.slice();
      smoothChart.data.datasets[3].data = chains.polygon.smoothed.slice();
      smoothChart.update();
    }
    if (rawChart) {
      rawChart.data.labels = labels;
      rawChart.data.datasets[0].data = chains.ethereum.raw.slice();
      rawChart.data.datasets[1].data = chains.arbitrum.raw.slice();
      rawChart.data.datasets[2].data = chains.optimism.raw.slice();
      rawChart.data.datasets[3].data = chains.polygon.raw.slice();
      rawChart.update();
    }
    if (effectiveChart) {
      effectiveChart.data.labels = labels;
      effectiveChart.data.datasets[0].data = chains.ethereum.effective.slice();
      effectiveChart.data.datasets[1].data = chains.arbitrum.effective.slice();
      effectiveChart.data.datasets[2].data = chains.optimism.effective.slice();
      effectiveChart.data.datasets[3].data = chains.polygon.effective.slice();
      effectiveChart.update();
    }
  }

  function updateBars() {
    if (ethBar) {
      ethBar.data.datasets[0].data = chains.ethereum.assets.slice();
      ethBar.update();
    }
    if (arbBar) {
      arbBar.data.datasets[0].data = chains.arbitrum.assets.slice();
      arbBar.update();
    }
    if (optBar) {
      optBar.data.datasets[0].data = chains.optimism.assets.slice();
      optBar.update();
    }
    if (polyBar) {
      polyBar.data.datasets[0].data = chains.polygon.assets.slice();
      polyBar.update();
    }
    if (tvlBar) {
      tvlBar.data.datasets[0].data = [
        chains.ethereum.tvl,
        chains.arbitrum.tvl,
        chains.optimism.tvl,
        chains.polygon.tvl
      ];
      tvlBar.update();
    }
  }

  function formatNum(n) {
    return (typeof n === 'number' && !isNaN(n) ? n : 0).toFixed(4);
  }

  function updateTable() {
    var container = document.querySelector('.trioapy');
    if (!container) return;
    var eth = chains.ethereum;
    var arb = chains.arbitrum;
    var opt = chains.optimism;
    var poly = chains.polygon;
    container.innerHTML =
      '<table class="risk-table">' +
      '<thead><tr><th>Metric</th><th>Arbitrum</th><th>Ethereum</th><th>Optimism</th><th>Polygon</th></tr></thead>' +
      '<tbody>' +
      '<tr><td>Noise</td><td>' + formatNum(arb.noise) + '</td><td>' + formatNum(eth.noise) + '</td><td>' + formatNum(opt.noise) + '</td><td>' + formatNum(poly.noise) + '</td></tr>' +
      '<tr><td>Instability</td><td>' + formatNum(arb.instability) + '</td><td>' + formatNum(eth.instability) + '</td><td>' + formatNum(opt.instability) + '</td><td>' + formatNum(poly.instability) + '</td></tr>' +
      '<tr><td>Liquidity Stress</td><td>' + formatNum(arb.liquidity) + '</td><td>' + formatNum(eth.liquidity) + '</td><td>' + formatNum(opt.liquidity) + '</td><td>' + formatNum(poly.liquidity) + '</td></tr>' +
      '</tbody></table>';
  }

  async function fetchAndUpdate() {
    try {
      var res = await fetch("https://aby-engine-v1.onrender.com/api/v1/markets");
      if (!res || !res.ok) return;
      var data = await res.json();

         console.log("API DATA →", data); 

      if (!data || typeof data !== 'object') return;
      pushData(data);
      updateLineCharts();
      updateBars();
      updateTable();
    } catch (err) {}
  }

  function startLiveUpdates() {
    updateTable();
    fetchAndUpdate();
    setInterval(fetchAndUpdate, 2000);
  }

  function init() {
    initChains();
    smoothChart = createMetricChart('sandr');
    rawChart = createMetricChart('rawapy');
    effectiveChart = createMetricChart('eapy');
    ethBar = createAssetChart('eth', 'Ethereum', COLORS.ethereum);
    arbBar = createAssetChart('arb', 'Arbitrum', COLORS.arbitrum);
    optBar = createAssetChart('opt', 'Optimism', COLORS.optimism);
    polyBar = createAssetChart('poly', 'Polygon', COLORS.polygon);
    tvlBar = createTVLChart();
    startLiveUpdates();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
