import type { TableExpandRenderMode } from "./type";
import "./expandedRowContent.css";

interface ExpandedRowContentProps {
  isExpanded: boolean;
  colSpan: number;
  renderMode?: TableExpandRenderMode;
  children: React.ReactNode;
}

/** Internal to `Table`: renders the expanded content of a row (`wrapped` in a `<tr><td>` or `unwrapped`). */
export const ExpandedRowContent = (props: ExpandedRowContentProps) => {
  const { isExpanded, colSpan, renderMode = "wrapped", children } = props;

  if (!isExpanded) return null;

  if (renderMode === "unwrapped") {
    return <>{children}</>;
  }

  return (
    <tr className="bg-lime-50/40 border-solid">
      <td
        colSpan={colSpan}
        className="border-solid border-b-[1px] border-b-stone-200 overflow-hidden p-0"
      >
        <div className="expanded-row-panel">{children}</div>
      </td>
    </tr>
  );
};
