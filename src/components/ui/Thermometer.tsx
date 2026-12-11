/** Chart wrapper: the 0-100 "atinada" bar. The value comes from the Postgres RPC, never computed here. */
export function Thermometer({ value }: { value: number }) {
  return <div className="therm" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Termómetro de atinada"><i style={{ width: `${value}%` }} /></div>;
}
