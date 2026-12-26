export function shownPrice(perNight: number, nights: number, showTotal: boolean): number {
  return showTotal && nights > 0 ? Math.round(perNight * nights * 100) / 100 : perNight;
}
