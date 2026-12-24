// Spec §13.3. TODO(CanMerge): lawyer + RCIC sign-off before launch.
export const disclaimers = {
  toolResult:
    "This is an estimate based on your answers, not legal advice or a guarantee. Immigration rules change. A licensed consultant will confirm your options.",
  programPage: (date: string, consultant: string, rcic: string) =>
    `General information only, not legal advice. Last reviewed ${date} by ${consultant}, RCIC #${rcic}.`,
  stories:
    "Shared with the client's written permission. Every case is different; past results don't guarantee future outcomes.",
  footer: "CanMerge Immigration Inc. is not affiliated with the Government of Canada.",
};
