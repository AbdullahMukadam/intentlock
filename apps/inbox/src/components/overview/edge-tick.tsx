type TickProps = {
  x?: number | string;
  y?: number | string;
  index?: number;
  payload?: { value: unknown };
  format: (value: unknown) => string;
};

export function EdgeTick({ x = 0, y = 0, index = 0, payload, format }: TickProps) {
  return (
    <text
      x={Number(x)}
      y={Number(y)}
      dy={12}
      textAnchor={index === 0 ? "start" : "end"}
      className="fill-muted-foreground text-[11px] tabular-nums"
    >
      {format(payload?.value)}
    </text>
  );
}
