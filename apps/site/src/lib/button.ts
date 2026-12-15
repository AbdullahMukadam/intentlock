const BASE =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium whitespace-nowrap transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const LARGE = "h-9 px-3.5 text-sm";

const SMALL = "h-8 px-3 text-sm";

const PRIMARY = `${BASE} border-primary bg-primary text-primary-foreground hover:bg-primary/90`;

const OUTLINE = `${BASE} border-border bg-background text-foreground hover:bg-muted`;

export const PRIMARY_BUTTON = `${PRIMARY} ${LARGE}`;

export const PRIMARY_BUTTON_SMALL = `${PRIMARY} ${SMALL}`;

export const OUTLINE_BUTTON = `${OUTLINE} ${LARGE}`;

export const OUTLINE_BUTTON_SMALL = `${OUTLINE} ${SMALL}`;

export const MINI_PRIMARY_BUTTON = `${PRIMARY} h-7 px-2.5 text-xs`;

export const MINI_OUTLINE_BUTTON = `${OUTLINE} h-7 px-2.5 text-xs`;

export const ICON_BUTTON =
  "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
