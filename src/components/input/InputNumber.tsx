import { useState, useEffect } from "react";
import { Input } from "./Input";
import type { InputNumberProps } from "./types";

function formatNumber(value: number): string {
  if (isNaN(value)) return "";
  return value.toLocaleString("id-ID");
}

/** Numeric field (used in match, round and transaction forms). Controlled by the caller. */
export function InputNumber(props: InputNumberProps) {
  const { value, onChange, ...rest } = props;

  const [displayValue, setDisplayValue] = useState<string>(formatNumber(value));

  useEffect(() => {
    setDisplayValue(formatNumber(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digitsOnly = raw.replace(/[^\d]/g, "");
    const numeric = digitsOnly === "" ? 0 : Number(digitsOnly);

    setDisplayValue(digitsOnly === "" ? "" : formatNumber(numeric));
    onChange(numeric);
  };

  return <Input {...rest} type="text" value={displayValue} onChange={handleChange} />;
}
