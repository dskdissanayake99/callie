export default function StatusLegend() {
  return (
    <section className="legend-bar" aria-label="Status and Call Target Colour Legend">
      <span className="legend-title">Legend</span>
      <div className="legend-items">
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--target" aria-hidden="true" />
          100+ Calls Target
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--day" aria-hidden="true" />
          Day Shift (Ends 4 PM)
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--night" aria-hidden="true" />
          Night Shift
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--full-leave" aria-hidden="true" />
          Full-Day Leave
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--short-leave" aria-hidden="true" />
          Short Leave
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--half-day" aria-hidden="true" />
          Half-Day Shift
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--logged-out" aria-hidden="true" />
          Not Logged In
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch--missing" aria-hidden="true" />
          Unavailable (Missing Status)
        </span>
      </div>
    </section>
  );
}
