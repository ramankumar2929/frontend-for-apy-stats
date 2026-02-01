// get canvas
const ctx = document.getElementById("priceChart").getContext("2d");
let h=document.querySelector(".value")
let maxvalue=0;

// arrays to store data
let timeLabels = [];
let APYvalues = [];

// create chart
const priceChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: timeLabels,      // X-axis (time)
      datasets: [{
  label: "APY vs Time",
  data: APYvalues,

  borderWidth: 3,
  borderColor: "#22d3ee",      // brighter cyan
  backgroundColor: "rgba(34,211,238,0.18)",

  tension: 0.35,
  fill: true,
  pointRadius: 0
}]


  },
   options: {
  animation: false,
  responsive: true,
  maintainAspectRatio: false,

  plugins: {
    legend: {
      labels: {
        color: "#e2e8f0"
      }
    }
  },

  scales: {
  x: {
    ticks: { color: "#cbd5e1" },   // brighter text
    grid: { color: "rgba(255,255,255,0.10)" },  // brighter grid
    title: {
      display: true,
      text: "Time",
      color: "#e2e8f0"
    }
  },
  y: {
    ticks: { color: "#cbd5e1" },
    grid: { color: "rgba(255,255,255,0.10)" },
    title: {
      display: true,
      text: "APY (%)",
      color: "#e2e8f0"
    }
  }
}

}

});

// fetch price every 2 seconds and update graph
setInterval(() => {
  fetch("https://aby-engine-v1.onrender.com/api/v1/markets")
    .then(res => res.json())
    .then(data => {
      let price = parseFloat(data.rawAPY);
      let time = new Date().toLocaleTimeString();

      // add new point
      timeLabels.push(time);
      APYvalues.push(price);

      // keep last 20 points (optional)
      if (timeLabels.length > 20) {
        timeLabels.shift(); 
        APYvalues.shift();
      }

      // redraw graph
      priceChart.update();

        if(price>maxvalue){
            maxvalue=price;
        }
        h.innerHTML=maxvalue

    });
}, 2000);
