import classNames from "classnames";

interface SwitchProps {
  name: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  className?: string;
  direction?: "row" | "column";
}

/** On/off toggle. Controlled by the caller. Below `lg`, the compact track gets a transparent touch-sized hit area. */
export const Switch = (props: SwitchProps) => {
  const { name, checked, onChange, label, className, direction } = props;

  return (
    <div
      className={classNames(
        "relative flex w-full",
        direction === "row" ? "inline-flex gap-4 items-center justify-start" : "flex-col",
        className,
      )}
    >
      {label && (
        <label
          htmlFor={name}
          className={classNames(
            "block text-gray-700",
            direction === "row" ? "flex items-center flex-shrink-0 text-sm h-9.5" : "text-xs mb-1",
          )}
        >
          {label}
        </label>
      )}

      <div>
        <input
          id={name}
          name={name}
          type="checkbox"
          className="hidden"
          value={checked as unknown as string}
          onChange={(e) => {
            onChange(e.target.checked);
          }}
          checked={checked}
        />
        <label
          htmlFor={name}
          className={classNames(
            "relative w-10 h-5 flex items-center cursor-pointer rounded-full border border-gray-300 max-lg:touch-hit-area",
            {
              "bg-emerald-500": checked,
              "bg-gray-200": !checked,
            },
          )}
        >
          <span
            className={classNames(
              "relative inline-block w-5 h-5 transition-transform duration-200 ease-in-out bg-white shadow-sm rounded-full ring-0 border-solid border-[1px] border-gray-300",
              {
                "translate-x-5 before:bg-green-400 after:scale-100": checked,
                "-translate-x-1": !checked,
              },
            )}
          />
        </label>
      </div>
    </div>
  );
};
