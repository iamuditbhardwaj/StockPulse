
import { useEffect, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
} from "lightweight-charts";

function CandlestickChartView({ data = [] }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || data.length === 0) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 360,
      layout: {
        background: { color: "#080B10" },
        textColor: "#E5E7EB",
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "#1B2635" },
        horzLines: { color: "#1B2635" },
      },
      rightPriceScale: {
        borderColor: "#263548",
      },
      timeScale: {
        borderColor: "#263548",
        timeVisible: false,
      },
      crosshair: {
        mode: 0,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#14B8A6",
      downColor: "#EF4444",
      borderUpColor: "#14B8A6",
      borderDownColor: "#EF4444",
      wickUpColor: "#14B8A6",
      wickDownColor: "#EF4444",
    });

    const candleData = data
      .map((item) => ({
        time: String(item.date).slice(0, 10),
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
      }))
      .filter((item) => {
        const validDate = /^\d{4}-\d{2}-\d{2}$/.test(item.time);
        const validPrices = [
          item.open,
          item.high,
          item.low,
          item.close,
        ].every(Number.isFinite);

        return validDate && validPrices;
      })
      .sort((a, b) => a.time.localeCompare(b.time));

    candleSeries.setData(candleData);
    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length > 0) {
        chart.applyOptions({
          width: entries[0].contentRect.width,
        });
      }
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [data]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "360px",
      }}
    />
  );
}

export default CandlestickChartView;
