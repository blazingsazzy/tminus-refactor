export class Colors {
  static surface = "#1B232A";
  static onSurface = "#A7AFB7";
  static primary = "#5ED5A8";
  static onPrimary = "#171D22";
  static secondary = "#1E272E";
  static onSecondary = "#FFFFFF";
  static outlined = "#777777";
  static disabled = "#3E474F";
  static error = "#DD4B4B";
  static success = "#5ED5A8";
  static background = "#161C22";
  static onBackground = "#FFFFFF";
  static text = "#C1C7CD";
  static hairlineBorder = "#FFFFFF05";

  static withOp = (color: string, opacity: number) => {
    const clamped = Math.max(0, Math.min(1, opacity));

    const alpha = Math.round(clamped * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();

    return `${color}${alpha}`;
  };
}
