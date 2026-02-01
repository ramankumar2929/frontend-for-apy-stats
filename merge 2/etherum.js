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
      label: "APY value  vs Time",
      data:  APYvalues,     // Y-axis (price)
      borderWidth: 2,
      tension: 0.3
    }]
  },
  options: {
    animation: false,
    responsive: true,
    //  maintainAspectRatio: false, 
    scales: {
      x: {
        title: {
          display: true,
          text: "Time"
        }
      },
      y: {
        title: {
          display: true,
          text: "APY in %"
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
